import { expect, test, type Page } from '@playwright/test'
import { buildColumnBoardRows, COLUMN_BOARD_ID, toColumnSeedId } from './helpers/column-board-rows'
import {
  chooseColumnAction,
  findColumnHeadings,
  findColumnRegion,
  openColumnBoard,
} from './helpers/column-board-page'
import { readLanesContentRows, type LanesContentRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard } from './helpers/open-lanes-app'

// Todo (1 card), Doing (2 cards, 1 checklist item each), Later (0 cards), Done (1 card).
const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'Todo', cardTitles: ['Write brief'] },
    { name: 'Doing', cardTitles: ['Draft copy', 'Pick images'], checklistTextsPerCard: ['Check'] },
    { name: 'Later', cardTitles: [] },
    { name: 'Done', cardTitles: ['Kick-off'] },
  ],
})
const DIALOG_TITLE = 'Delete column "Doing" and its 2 cards?'

/** Rows left after deleting columns: their cards and checklist items go too, every other row
 *  stays deep-equal, except that 'Columns test' columns are renumbered 0..n-1 on purpose. */
function buildRowsAfterDeleting(before: LanesContentRows, columnIds: string[]): LanesContentRows {
  const goneCardIds = before.cards
    .filter((card) => columnIds.includes(String(card.columnId)))
    .map((card) => card.id)
  const keptBoardColumns = before.columns
    .filter(
      (column) => column.boardId === COLUMN_BOARD_ID && !columnIds.includes(String(column.id)),
    )
    .sort((left, right) => Number(left.position) - Number(right.position))
  return {
    ...before,
    columns: before.columns
      .filter((column) => !columnIds.includes(String(column.id)))
      .map((column) =>
        column.boardId === COLUMN_BOARD_ID
          ? { ...column, position: keptBoardColumns.indexOf(column) }
          : column,
      ),
    cards: before.cards.filter((card) => !goneCardIds.includes(card.id)),
    checklistItems: before.checklistItems.filter((item) => !goneCardIds.includes(item.cardId)),
  }
}

async function openDoingDeleteDialog(page: Page) {
  await chooseColumnAction(page, findColumnRegion(page, 'Doing'), 'Delete column')
  const dialog = page.getByRole('dialog', { name: DIALOG_TITLE, exact: true })
  await expect(dialog).toBeVisible()
  return dialog
}

function findActionsButton(page: Page, columnName: string) {
  return findColumnRegion(page, columnName).getByRole('button', {
    name: 'Column actions',
    exact: true,
  })
}

test('test_AC_5_cancel_keeps_doing_then_each_delete_removes_only_that_column_and_its_cards', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  const rowsBefore = await readLanesContentRows(page)
  const doingCardIds = rowsBefore.cards
    .filter((card) => card.columnId === toColumnSeedId(2))
    .map((card) => card.id)
  const doingItems = rowsBefore.checklistItems.filter((i) => doingCardIds.includes(i.cardId))
  expect(doingItems).toHaveLength(2)

  // Doing → dialog → Cancel: nothing changes, focus back on its "Column actions".
  let dialog = await openDoingDeleteDialog(page)
  await expect(dialog).toContainText("This can't be undone.")
  await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused()
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expect(findActionsButton(page, 'Doing')).toBeFocused()
  expect(await readLanesContentRows(page)).toEqual(rowsBefore)

  // Doing → dialog → Delete: column, its cards and their checklist items go.
  dialog = await openDoingDeleteDialog(page)
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expect(findColumnHeadings(page)).toHaveText(['Todo', 'Later', 'Done'])
  await expect(findActionsButton(page, 'Later')).toBeFocused()
  await expect(page.getByRole('status').filter({ hasText: 'Column deleted.' })).toBeAttached()
  const afterDoing = buildRowsAfterDeleting(rowsBefore, [toColumnSeedId(2)])
  await expect.poll(() => readLanesContentRows(page)).toEqual(afterDoing)

  // Later is empty: removed at once, no dialog.
  await chooseColumnAction(page, findColumnRegion(page, 'Later'), 'Delete column')
  await expect(findColumnHeadings(page)).toHaveText(['Todo', 'Done'])
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(findActionsButton(page, 'Done')).toBeFocused()
  const afterLater = buildRowsAfterDeleting(rowsBefore, [toColumnSeedId(2), toColumnSeedId(3)])
  await expect.poll(() => readLanesContentRows(page)).toEqual(afterLater)

  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  await expect(findColumnHeadings(page)).toHaveText(['Todo', 'Done'])
  expect(await readLanesContentRows(page)).toEqual(afterLater)

  // Done (last, 1 card), then Todo: focus falls back to the column before, then to the add
  // field, and the board shows "No columns yet" again.
  await chooseColumnAction(page, findColumnRegion(page, 'Done'), 'Delete column')
  dialog = page.getByRole('dialog', { name: 'Delete column "Done" and its 1 card?', exact: true })
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(findColumnHeadings(page)).toHaveText(['Todo'])
  await expect(findActionsButton(page, 'Todo')).toBeFocused()
  await chooseColumnAction(page, findColumnRegion(page, 'Todo'), 'Delete column')
  dialog = page.getByRole('dialog', { name: 'Delete column "Todo" and its 1 card?', exact: true })
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
  const board = page.getByRole('main')
  await expect(board.getByRole('heading', { level: 3, name: 'No columns yet' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Column name', exact: true })).toBeFocused()
  const allGone = buildRowsAfterDeleting(rowsBefore, [1, 2, 3, 4].map(toColumnSeedId))
  await expect.poll(() => readLanesContentRows(page)).toEqual(allGone)
})

test('test_AC_5_escape_closes_the_delete_dialog_and_deletes_nothing', async ({ page }) => {
  await openColumnBoard(page, ROWS)
  const rowsBefore = await readLanesContentRows(page)

  const dialog = await openDoingDeleteDialog(page)
  await page.keyboard.press('Escape')

  await expect(dialog).toBeHidden()
  await expect(findActionsButton(page, 'Doing')).toBeFocused()
  await expect(findColumnHeadings(page)).toHaveText(['Todo', 'Doing', 'Later', 'Done'])
  expect(await readLanesContentRows(page)).toEqual(rowsBefore)
})
