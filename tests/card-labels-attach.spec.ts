import { expect, test, type Locator, type Page } from '@playwright/test'
import { findCardTile } from './helpers/card-drag-gestures'
import {
  findCardEditor,
  findCardEditorParts,
  openCardEditorByClick,
  readSavedCard,
} from './helpers/card-editor-page'
import { buildColumnBoardRows, COLUMN_BOARD_ID } from './helpers/column-board-rows'
import { openColumnBoard } from './helpers/column-board-page'
import { readLanesRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard } from './helpers/open-lanes-app'

// The sample board (F1) has labels of its own, so read only this test board's labels.
async function readColumnBoardLabels(page: Page) {
  return (await readLanesRows(page, 'labels')).filter((label) => label.boardId === COLUMN_BOARD_ID)
}

test.use({ colorScheme: 'light' })

const ROWS = buildColumnBoardRows({ columns: [{ name: 'To do', cardTitles: ['Draft blog post'] }] })
const CARD_ID = 'e2e-f2-card-1-1'
const COLOUR_NAMES = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple']

/** The background colour a probe element gets from `var(--label-red-bg)` on this page. */
async function readRedLabelBackground(tile: Locator): Promise<string> {
  return tile.evaluate(() => {
    const probe = document.createElement('span')
    probe.style.backgroundColor = 'var(--label-red-bg)'
    document.body.append(probe)
    const colour = getComputedStyle(probe).backgroundColor
    probe.remove()
    return colour
  })
}

async function saveAndReload(editor: Locator) {
  await findCardEditorParts(editor).saveButton.click()
  await expect(editor).toBeHidden()
  await editor.page().reload()
  await expectOpenBoard(editor.page(), 'Columns test')
}

test('test_AC_4_create_urgent_in_red_attach_save_reload_then_detach_save_reload', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  let editor = await openCardEditorByClick(page, 'Draft blog post')
  await expect(editor.getByRole('checkbox', { name: 'Urgent', exact: true })).toHaveCount(0)
  await expect(editor.getByText('No labels on this board yet. Create one below.')).toBeVisible()
  const colour = editor.getByRole('group', { name: 'Colour', exact: true })
  for (const name of COLOUR_NAMES) await expect(colour.getByRole('radio', { name })).toBeAttached()
  await expect(colour.getByRole('radio', { name: 'Red', exact: true })).toBeChecked()

  await editor.getByRole('textbox', { name: 'Label name', exact: true }).fill('Urgent')
  await editor.getByRole('button', { name: 'Create label', exact: true }).click()
  const urgentBox = editor.getByRole('checkbox', { name: 'Urgent', exact: true })
  await expect(urgentBox).toBeFocused()
  await expect(urgentBox).not.toBeChecked()
  await expect
    .poll(() => readColumnBoardLabels(page))
    .toEqual([{ id: expect.any(String), boardId: COLUMN_BOARD_ID, name: 'Urgent', colour: 'red' }])
  await page.keyboard.press('Space')
  await expect(urgentBox).toBeChecked()
  await saveAndReload(editor)

  const tile = findCardTile(page, 'Draft blog post')
  const chip = tile.locator('[data-label-colour="red"]')
  await expect(chip).toHaveText('Urgent')
  const redBackground = await readRedLabelBackground(tile)
  expect(redBackground).not.toBe('rgba(0, 0, 0, 0)')
  await expect(chip).toHaveCSS('background-color', redBackground)
  await expect(tile).toHaveAccessibleDescription(/Labels: Urgent/)
  const [urgent] = await readColumnBoardLabels(page)
  expect((await readSavedCard(page, CARD_ID))?.labelIds).toEqual([urgent.id])

  editor = await openCardEditorByClick(page, 'Draft blog post')
  await expect(editor.getByRole('checkbox', { name: 'Urgent', exact: true })).toBeChecked()
  await editor.getByRole('checkbox', { name: 'Urgent', exact: true }).uncheck()
  await saveAndReload(editor)

  await expect(findCardTile(page, 'Draft blog post')).toBeVisible()
  await expect(findCardTile(page, 'Draft blog post').locator('[data-label-colour]')).toHaveCount(0)
  await expect(findCardTile(page, 'Draft blog post').getByText('Urgent')).toHaveCount(0)
  expect((await readSavedCard(page, CARD_ID))?.labelIds).toEqual([])
  editor = await openCardEditorByClick(page, 'Draft blog post')
  const stillOffered = editor.getByRole('checkbox', { name: 'Urgent', exact: true })
  await expect(stillOffered).toBeVisible()
  await expect(stillOffered).not.toBeChecked()
  expect(await readColumnBoardLabels(page)).toHaveLength(1)
})

test('test_AC_4_enter_in_label_name_creates_the_label_and_never_saves_the_card', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  const editor = await openCardEditorByClick(page, 'Draft blog post')
  await findCardEditorParts(editor).titleField.fill('Unsaved title')
  const nameField = editor.getByRole('textbox', { name: 'Label name', exact: true })

  await nameField.fill('Docs')
  await nameField.press('Enter')

  await expect(editor.getByRole('checkbox', { name: 'Docs', exact: true })).toBeFocused()
  await expect(findCardEditor(page)).toBeVisible()
  await expect(nameField).toHaveValue('')
  expect(await readSavedCard(page, CARD_ID)).toEqual(ROWS.cards[0])

  await findCardEditorParts(editor).cancelButton.click()
  await expect(findCardEditor(page)).toBeHidden()
  await expect(findCardTile(page, 'Draft blog post')).toBeFocused()
  expect(await readSavedCard(page, CARD_ID)).toEqual(ROWS.cards[0])
  expect(await readColumnBoardLabels(page)).toEqual([
    { id: expect.any(String), boardId: COLUMN_BOARD_ID, name: 'Docs', colour: 'red' },
  ])
})
