import { expect, test } from '@playwright/test'
import {
  dragCardByMouse,
  findCardTile,
  findPointInBox,
  pickUpCardByKeyboard,
  readColumnCardTitles,
  waitForPaintedFrames,
} from './helpers/card-drag-gestures'
import {
  findCardEditor,
  findCardEditorParts,
  openCardEditorByClick,
  readSavedCard,
} from './helpers/card-editor-page'
import { buildColumnBoardRows } from './helpers/column-board-rows'
import { findColumnRegion, openColumnBoard } from './helpers/column-board-page'
import { expectOpenBoard } from './helpers/open-lanes-app'

const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'To do', cardTitles: ['Draft blog post', 'Plan launch'] },
    { name: 'Doing', cardTitles: [] },
  ],
})
const CARD_ID = 'e2e-f2-card-1-1'
const DESCRIPTION = 'Share it on Friday.\nThen post it in the newsletter.'

test('test_AC_1_click_edit_save_reload_enter_opens_and_escape_discards_the_last_edit', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  const editor = await openCardEditorByClick(page, 'Draft blog post')
  const { titleField, descriptionField, saveButton } = findCardEditorParts(editor)
  await expect(editor.getByText('In column To do', { exact: true })).toBeVisible()
  await expect(titleField).toBeFocused()
  await expect(titleField).toHaveValue('Draft blog post')
  await expect(descriptionField).toHaveAttribute('placeholder', 'Add more detail')

  await titleField.fill('Publish blog post')
  await descriptionField.fill(DESCRIPTION)
  await saveButton.click()

  await expect(findCardEditor(page)).toBeHidden()
  await expect(findCardTile(page, 'Publish blog post')).toBeFocused()
  await expect(findCardTile(page, 'Draft blog post')).toHaveCount(0)
  await expect(page.getByText('Card saved.', { exact: true })).toBeAttached()
  await expect
    .poll(async () => (await readSavedCard(page, CARD_ID))?.title)
    .toBe('Publish blog post')
  expect((await readSavedCard(page, CARD_ID))?.description).toBe(DESCRIPTION)

  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  await findCardTile(page, 'Publish blog post').focus()
  await page.keyboard.press('Enter')
  const reopened = findCardEditorParts(findCardEditor(page))
  await expect(findCardEditor(page)).toBeVisible()
  await expect(reopened.titleField).toHaveValue('Publish blog post')
  await expect(reopened.descriptionField).toHaveValue(DESCRIPTION)

  await reopened.titleField.fill('Publish blog post later')
  await page.keyboard.press('Escape')

  await expect(findCardEditor(page)).toBeHidden()
  await expect(findCardTile(page, 'Publish blog post')).toBeFocused()
  await expect(findCardTile(page, 'Publish blog post later')).toHaveCount(0)
  expect((await readSavedCard(page, CARD_ID))?.title).toBe('Publish blog post')
  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  await expect(findCardTile(page, 'Publish blog post')).toBeVisible()
})

for (const discardControl of ['Cancel', 'Close'] as const) {
  test(`test_AC_1_${discardControl.toLowerCase()}_discards_edits_and_returns_focus_to_the_tile`, async ({
    page,
  }) => {
    await openColumnBoard(page, ROWS)
    const editor = await openCardEditorByClick(page, 'Draft blog post')
    const parts = findCardEditorParts(editor)
    await parts.titleField.fill('Throw this away')
    await parts.descriptionField.fill('And this')

    await (discardControl === 'Cancel' ? parts.cancelButton : parts.closeButton).click()

    await expect(findCardEditor(page)).toBeHidden()
    await expect(findCardTile(page, 'Draft blog post')).toBeFocused()
    expect(await readSavedCard(page, CARD_ID)).toEqual(ROWS.cards[0])
  })
}

test('test_AC_1_a_click_on_the_backdrop_keeps_the_editor_and_the_typing', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openColumnBoard(page, ROWS)
  const editor = await openCardEditorByClick(page, 'Draft blog post')
  const { titleField } = findCardEditorParts(editor)
  await titleField.fill('Still typing')
  const box = await editor.boundingBox()
  expect(box && box.x > 4 && box.y > 4).toBe(true)

  await page.mouse.click(4, 4)

  await expect(findCardEditor(page)).toBeVisible()
  await expect(titleField).toHaveValue('Still typing')
})

test('test_AC_1_space_lifts_and_enter_drops_without_opening_editor', async ({ page }) => {
  await openColumnBoard(page, ROWS)
  await pickUpCardByKeyboard(page, 'Draft blog post')

  await page.keyboard.press('Enter')

  await expect(findCardTile(page, 'Draft blog post')).not.toHaveAttribute('aria-pressed', 'true')
  await waitForPaintedFrames(page)
  await expect(findCardEditor(page)).toHaveCount(0)
  expect(await readColumnCardTitles(page, 'To do')).toEqual(['Draft blog post', 'Plan launch'])
})

test('test_AC_1_mouse_drag_to_another_column_does_not_open_editor', async ({ page }) => {
  await openColumnBoard(page, ROWS)
  const emptyBox = findColumnRegion(page, 'Doing').getByText('No cards yet', { exact: true })

  await dragCardByMouse(page, 'Draft blog post', await findPointInBox(emptyBox))

  await expect.poll(() => readColumnCardTitles(page, 'Doing')).toEqual(['Draft blog post'])
  await waitForPaintedFrames(page)
  await expect(findCardEditor(page)).toHaveCount(0)
  await openCardEditorByClick(page, 'Draft blog post')
})
