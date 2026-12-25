import { expect, test, type Page } from '@playwright/test'
import { readColumnCardTitles } from './helpers/card-drag-gestures'
import { buildColumnBoardRows, COLUMN_BOARD_ID, toColumnSeedId } from './helpers/column-board-rows'
import { findColumnRegion, openColumnBoard } from './helpers/column-board-page'
import { readLanesRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard } from './helpers/open-lanes-app'

const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'To do', cardTitles: ['Plan launch'] },
    { name: 'Doing', cardTitles: [] },
  ],
})

function findAddCardParts(page: Page, columnName: string) {
  const column = findColumnRegion(page, columnName)
  return {
    titleField: column.getByRole('textbox', { name: 'Card title', exact: true }),
    addButton: column.getByRole('button', { name: 'Add card', exact: true }),
    alert: column.getByRole('alert'),
  }
}

async function readSavedCardsOf(page: Page, columnId: string) {
  const cards = await readLanesRows(page, 'cards')
  return cards
    .filter((card) => card.columnId === columnId)
    .sort((left, right) => Number(left.position) - Number(right.position))
    .map(({ title, position, boardId }) => ({ title, position, boardId }))
}

test('test_AC_1_padded_title_is_added_last_trimmed_field_cleared_and_kept_after_reload', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  const { titleField, addButton } = findAddCardParts(page, 'To do')
  await expect(titleField).toHaveAttribute('placeholder', 'Add a card')
  await expect(addButton).toBeVisible()
  await expect.poll(() => readColumnCardTitles(page, 'To do')).toEqual(['Plan launch'])

  await titleField.fill('  Write press release ')
  await titleField.press('Enter')

  await expect(titleField).toHaveValue('')
  await expect(titleField).toBeFocused()
  await expect
    .poll(() => readColumnCardTitles(page, 'To do'))
    .toEqual(['Plan launch', 'Write press release'])
  expect(await readColumnCardTitles(page, 'Doing')).toEqual([])
  await expect
    .poll(() => readSavedCardsOf(page, toColumnSeedId(1)))
    .toEqual([
      { title: 'Plan launch', position: 0, boardId: COLUMN_BOARD_ID },
      { title: 'Write press release', position: 1, boardId: COLUMN_BOARD_ID },
    ])

  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  await expect
    .poll(() => readColumnCardTitles(page, 'To do'))
    .toEqual(['Plan launch', 'Write press release'])
  await expect.poll(() => readColumnCardTitles(page, 'Doing')).toEqual([])
  await expect(findAddCardParts(page, 'To do').titleField).toHaveValue('')
})

test('test_AC_1_blank_title_by_enter_shows_the_error_and_adds_nothing', async ({ page }) => {
  await openColumnBoard(page, ROWS)
  const { titleField, alert } = findAddCardParts(page, 'To do')

  await titleField.fill('   ')
  await titleField.press('Enter')

  await expect(alert).toHaveText('Card title must be 1–120 characters')
  await expect(titleField).toHaveAttribute('aria-invalid', 'true')
  await expect(titleField).toHaveValue('   ')
  await expect(titleField).toBeFocused()
  expect(await readColumnCardTitles(page, 'To do')).toEqual(['Plan launch'])
  expect(await readSavedCardsOf(page, toColumnSeedId(1))).toHaveLength(1)
})
