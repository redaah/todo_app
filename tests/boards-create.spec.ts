import { expect, test, type Page } from '@playwright/test'
import { readLanesRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard, openLanesAppOnBoard } from './helpers/open-lanes-app'

// F2's empty-board state (screen spec F2-columns.md) replaces F1's placeholder sentence.
const EMPTY_BOARD_TEXT = 'Add a column for each step of your work, like To do, Doing and Done.'

test('test_AC_2_blank_name_is_refused_and_q3_plan_is_created_trimmed_and_kept', async ({
  page,
}) => {
  await openLanesAppOnBoard(page, 'Product launch')
  const switcher = page.getByRole('combobox', { name: 'Board', exact: true })

  await page.getByRole('button', { name: 'New board', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'New board' })
  const nameField = dialog.getByLabel('Board name', { exact: true })
  await expect(nameField).toBeFocused()
  await expect(nameField).toHaveValue('')

  // Blank name: error, no board added, dialog stays open.
  await nameField.fill('   ')
  await dialog.getByRole('button', { name: 'Create board', exact: true }).click()
  await expect(dialog.getByRole('alert')).toContainText('Board name must be 1–60 characters')
  await expect(nameField).toHaveAttribute('aria-invalid', 'true')
  await expect(nameField).toHaveAccessibleDescription(/Board name must be 1–60 characters/)
  await expect(nameField).toBeFocused()
  await expect(dialog).toBeVisible()
  expect(await readLanesRows(page, 'boards')).toHaveLength(1)
  await expect(switcher.getByRole('option')).toHaveText(['Product launch'])

  // Padded name: saved trimmed, open, selected, focused, with no columns.
  await nameField.fill('  Q3 plan  ')
  await dialog.getByRole('button', { name: 'Create board', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expectOpenBoard(page, 'Q3 plan')
  await expect(page.getByRole('heading', { level: 2, name: 'Q3 plan', exact: true })).toBeFocused()
  await expect(switcher.getByRole('option')).toHaveText(['Product launch', 'Q3 plan'])
  await expect(page.getByText(EMPTY_BOARD_TEXT, { exact: true })).toBeVisible()

  const boards = await readLanesRows(page, 'boards')
  expect(boards.map((board) => board.name).sort()).toEqual(['Product launch', 'Q3 plan'])
  const q3PlanBoard = boards.find((board) => board.name === 'Q3 plan')
  expect(q3PlanBoard).toBeDefined()
  expect(q3PlanBoard?.position).toBe(1)
  const columns = await readLanesRows(page, 'columns')
  expect(columns.filter((column) => column.boardId === q3PlanBoard?.id)).toEqual([])

  // Reload: still listed and still open.
  await page.reload()
  await expectOpenBoard(page, 'Q3 plan')
  await expect(switcher.getByRole('option')).toHaveText(['Product launch', 'Q3 plan'])
  await expect(page.getByText(EMPTY_BOARD_TEXT, { exact: true })).toBeVisible()
})

async function readSavedBoardNames(page: Page): Promise<unknown[]> {
  return (await readLanesRows(page, 'boards')).map((board) => board.name)
}

test('test_AC_2_a_61_character_name_is_refused_and_the_dialog_stays', async ({ page }) => {
  await openLanesAppOnBoard(page, 'Product launch')

  await page.getByRole('button', { name: 'New board', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'New board' })
  await dialog.getByLabel('Board name', { exact: true }).fill('n'.repeat(61))
  await dialog.getByRole('button', { name: 'Create board', exact: true }).click()

  await expect(dialog.getByRole('alert')).toContainText('Board name must be 1–60 characters')
  await expect(dialog).toBeVisible()
  expect(await readSavedBoardNames(page)).toEqual(['Product launch'])
})

test('test_AC_2_cancel_closes_the_new_board_dialog_without_adding_a_board', async ({ page }) => {
  await openLanesAppOnBoard(page, 'Product launch')

  const newBoardButton = page.getByRole('button', { name: 'New board', exact: true })
  await newBoardButton.click()
  const dialog = page.getByRole('dialog', { name: 'New board' })
  await dialog.getByLabel('Board name', { exact: true }).fill('Never saved')
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()

  await expect(dialog).toBeHidden()
  await expect(newBoardButton).toBeFocused()
  await expectOpenBoard(page, 'Product launch')
  expect(await readSavedBoardNames(page)).toEqual(['Product launch'])
})

test('test_AC_2_escape_closes_the_new_board_dialog_without_adding_a_board', async ({ page }) => {
  await openLanesAppOnBoard(page, 'Product launch')

  await page.getByRole('button', { name: 'New board', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'New board' })
  await dialog.getByLabel('Board name', { exact: true }).fill('Never saved')
  await page.keyboard.press('Escape')

  await expect(dialog).toBeHidden()
  await expectOpenBoard(page, 'Product launch')
  expect(await readSavedBoardNames(page)).toEqual(['Product launch'])
})
