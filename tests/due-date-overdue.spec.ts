import { expect, test, type Locator, type Page } from '@playwright/test'
import {
  findCardTile,
  pickUpCardByKeyboard,
  readColumnCardTitles,
} from './helpers/card-drag-gestures'
import {
  findCardEditor,
  findCardEditorParts,
  openCardEditorByClick,
  readSavedCard,
} from './helpers/card-editor-page'
import {
  findCardListItem,
  findDueDateField,
  NEW_YORK_TODAY_MOMENT,
  readBrowserNow,
} from './helpers/card-meta-page'
import { buildColumnBoardRows, toColumnSeedId } from './helpers/column-board-rows'
import { openColumnBoard } from './helpers/column-board-page'
import { expectOpenBoard } from './helpers/open-lanes-app'

// Today is 2026-03-10 in New York: yesterday '2026-03-09', tomorrow '2026-03-11'. The due date
// goes through the editor's one Save; moves use the F3 keyboard recipe (Space, arrow, Space).
test.use({ timezoneId: 'America/New_York' })

const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'Todo', cardTitles: ['Write report'] },
    { name: 'Done', cardTitles: [] },
  ],
})
const CARD_ID = 'e2e-f2-card-1-1'

async function setDueDateAndSave(page: Page, date: string) {
  const editor = await openCardEditorByClick(page, 'Write report')
  await findDueDateField(editor).fill(date)
  await findCardEditorParts(editor).saveButton.click()
  await expect(findCardEditor(page)).toBeHidden()
  await expect.poll(async () => (await readSavedCard(page, CARD_ID))?.dueDate).toBe(date)
}

/** Moves by keyboard and checks the badge right after the drop, before the saved columnId is
 *  polled: the tile follows the column it is drawn in, not the database row. */
async function moveCardSideways(
  page: Page,
  arrow: 'ArrowRight' | 'ArrowLeft',
  column: string,
  overdueAfterDrop: boolean,
) {
  await pickUpCardByKeyboard(page, 'Write report')
  await page.keyboard.press(arrow)
  await page.keyboard.press('Space')
  await expect(findCardTile(page, 'Write report')).not.toHaveAttribute('aria-pressed', 'true')
  const badge = overdueBadge(findCardListItem(page, 'Write report'))
  await expect(badge).toHaveCount(overdueAfterDrop ? 1 : 0)
  await expect.poll(() => readColumnCardTitles(page, column)).toEqual(['Write report'])
  const columnId = toColumnSeedId(column === 'Todo' ? 1 : 2)
  await expect.poll(async () => (await readSavedCard(page, CARD_ID))?.columnId).toBe(columnId)
}

function overdueBadge(tileItem: Locator) {
  return tileItem.getByText('Overdue', { exact: true })
}

test('test_AC_2_overdue_follows_the_date_and_the_last_column_through_reload_moves_and_clear', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS, NEW_YORK_TODAY_MOMENT)
  const tileItem = findCardListItem(page, 'Write report')
  await expect(tileItem).toHaveCount(1)
  await expect(overdueBadge(tileItem)).toHaveCount(0)

  // (1) yesterday → Overdue, also after a reload with the date still set.
  await setDueDateAndSave(page, '2026-03-09')
  await expect(tileItem.getByText('Mar 9', { exact: true })).toBeVisible()
  await expect(overdueBadge(tileItem)).toBeVisible()
  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  expect(await readBrowserNow(page)).toBe('2026-03-10T16:00:00.000Z')
  await expect(overdueBadge(tileItem)).toBeVisible()
  const cardLists = page.getByRole('list', { name: /^Cards in / })
  await expect(cardLists.getByText('Overdue', { exact: true })).toHaveCount(1)
  const reopened = await openCardEditorByClick(page, 'Write report')
  await expect(findDueDateField(reopened)).toHaveValue('2026-03-09')
  await expect(reopened.getByText('Overdue', { exact: true })).toHaveCount(0)
  await findCardEditorParts(reopened).cancelButton.click()
  await expect(findCardEditor(page)).toBeHidden()

  // (2) into the last column → the date stays, the badge goes.
  await moveCardSideways(page, 'ArrowRight', 'Done', false)
  await expect(tileItem.getByText('Mar 9', { exact: true })).toBeVisible()
  await expect(overdueBadge(tileItem)).toHaveCount(0)

  // (3) back to the first column → Overdue again.
  await moveCardSideways(page, 'ArrowLeft', 'Todo', true)
  await expect(overdueBadge(tileItem)).toBeVisible()

  // (4) tomorrow → not overdue.
  await setDueDateAndSave(page, '2026-03-11')
  await expect(tileItem.getByText('Mar 11', { exact: true })).toBeVisible()
  await expect(overdueBadge(tileItem)).toHaveCount(0)

  // (5) yesterday again, then "Clear due date" → no badge, no date, editor empty.
  await setDueDateAndSave(page, '2026-03-09')
  await expect(overdueBadge(tileItem)).toBeVisible()
  const editor = await openCardEditorByClick(page, 'Write report')
  await editor.getByRole('button', { name: 'Clear due date', exact: true }).click()
  await expect(findDueDateField(editor)).toHaveValue('')
  await expect(findDueDateField(editor)).toBeFocused()
  await findCardEditorParts(editor).saveButton.click()
  await expect(findCardEditor(page)).toBeHidden()
  await expect.poll(async () => (await readSavedCard(page, CARD_ID))?.dueDate).toBeNull()
  await expect(overdueBadge(tileItem)).toHaveCount(0)
  await expect(tileItem.getByText('Mar 9', { exact: true })).toHaveCount(0)
  const cleared = await openCardEditorByClick(page, 'Write report')
  await expect(findDueDateField(cleared)).toHaveValue('')
  await expect(cleared.getByRole('button', { name: 'Clear due date', exact: true })).toHaveCount(0)
})
