import { expect, test } from '@playwright/test'
import {
  findCardEditor,
  findCardEditorParts,
  openCardEditorByClick,
} from './helpers/card-editor-page'
import {
  addChecklistItemInEditor,
  findCardListItem,
  findChecklistSection,
  NEW_YORK_TODAY_MOMENT,
  readSavedChecklist,
} from './helpers/card-meta-page'
import { buildColumnBoardRows } from './helpers/column-board-rows'
import { openColumnBoard } from './helpers/column-board-page'
import { expectOpenBoard } from './helpers/open-lanes-app'

// Checklist changes save at once (no Save click). The tile behind the modal editor is read with
// getByText inside its list item: the modal makes the board inert, so role queries skip it.
test.use({ timezoneId: 'America/New_York' })

const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'Todo', cardTitles: ['Write report'] },
    { name: 'Done', cardTitles: [] },
  ],
})
const CARD_ID = 'e2e-f2-card-1-1'
const SAVED_AFTER_TICK = [
  { id: expect.any(String), cardId: CARD_ID, text: 'Draft', done: true, position: 0 },
  { id: expect.any(String), cardId: CARD_ID, text: 'Review', done: false, position: 1 },
  { id: expect.any(String), cardId: CARD_ID, text: 'Send', done: false, position: 2 },
]

test('test_AC_3_add_three_items_tick_draft_tile_shows_1_of_3_before_and_after_reload', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS, NEW_YORK_TODAY_MOMENT)
  const tileItem = findCardListItem(page, 'Write report')
  const editor = await openCardEditorByClick(page, 'Write report')
  const checklist = findChecklistSection(editor)
  await expect(checklist.getByText('No items yet.', { exact: true })).toBeVisible()
  await expect(checklist.getByText('Checklist changes save right away.')).toBeVisible()

  await addChecklistItemInEditor(editor, 'Draft')
  await expect(page.getByText('Item added.', { exact: true })).toBeVisible()
  await addChecklistItemInEditor(editor, 'Review')
  await addChecklistItemInEditor(editor, 'Send')
  await expect(tileItem.getByText('0 / 3', { exact: true })).toBeVisible()
  await checklist.getByRole('checkbox', { name: 'Draft', exact: true }).check()

  await expect(checklist.getByText('1 of 3 done', { exact: true })).toBeVisible()
  await expect(tileItem.getByText('1 / 3', { exact: true })).toBeVisible()
  await expect.poll(() => readSavedChecklist(page, CARD_ID)).toEqual(SAVED_AFTER_TICK)

  await findCardEditorParts(editor).closeButton.click()
  await expect(findCardEditor(page)).toBeHidden()
  await expect(tileItem.getByText('1 / 3', { exact: true })).toBeVisible()

  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  await expect(tileItem.getByText('1 / 3', { exact: true })).toBeVisible()
  const reopened = await openCardEditorByClick(page, 'Write report')
  const boxes = findChecklistSection(reopened).getByRole('checkbox')
  await expect(boxes).toHaveCount(3)
  await expect(boxes.nth(0)).toBeChecked()
  await expect(boxes.nth(1)).not.toBeChecked()
  await expect(boxes.nth(2)).not.toBeChecked()
  for (const [index, name] of ['Draft', 'Review', 'Send'].entries()) {
    await expect(boxes.nth(index)).toHaveAccessibleName(name)
  }
  expect(await readSavedChecklist(page, CARD_ID)).toEqual(SAVED_AFTER_TICK)
})
