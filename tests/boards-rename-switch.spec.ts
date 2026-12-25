import { expect, test, type Page } from '@playwright/test'
import { putLanesContentRows, readLanesRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard, openLanesAppOnBoard } from './helpers/open-lanes-app'
import { SECOND_BOARD_NAME, SECOND_BOARD_ROWS } from './helpers/second-board-rows'

async function openAppWithTwoBoards(page: Page): Promise<void> {
  await openLanesAppOnBoard(page, 'Product launch')
  await putLanesContentRows(page, SECOND_BOARD_ROWS)
  await page.reload()
  await expectOpenBoard(page, 'Product launch')
}

async function readSavedBoardNames(page: Page): Promise<unknown[]> {
  return (await readLanesRows(page, 'boards')).map((board) => board.name).sort()
}

function findRenameParts(page: Page) {
  const nameField = page.getByRole('textbox', { name: 'Board name', exact: true })
  const renameForm = page.locator('form').filter({ has: nameField })
  return { nameField, renameForm, alert: renameForm.getByRole('alert') }
}

test('test_AC_4_rename_then_switch_survives_a_reload_and_a_blank_rename_is_refused', async ({
  page,
}) => {
  await openAppWithTwoBoards(page)
  const switcher = page.getByRole('combobox', { name: 'Board', exact: true })
  const { nameField, renameForm, alert } = findRenameParts(page)

  // Rename 'Product launch' to 'Launch v2'.
  await page.getByRole('button', { name: 'Rename board', exact: true }).click()
  await expect(nameField).toHaveValue('Product launch')
  await expect(nameField).toBeFocused()
  await nameField.fill('Launch v2')
  await renameForm.getByRole('button', { name: 'Save', exact: true }).click()
  await expectOpenBoard(page, 'Launch v2')
  await expect(
    page.getByRole('heading', { level: 2, name: 'Launch v2', exact: true }),
  ).toBeFocused()
  await expect(switcher.getByRole('option')).toHaveText(['Launch v2', SECOND_BOARD_NAME])

  // Pick the other board, then reload.
  await switcher.selectOption({ label: SECOND_BOARD_NAME })
  await expectOpenBoard(page, SECOND_BOARD_NAME)
  await page.reload()
  await expectOpenBoard(page, SECOND_BOARD_NAME)
  await expect(switcher.getByRole('option')).toHaveText(['Launch v2', SECOND_BOARD_NAME])

  // Blank rename of the open board (Enter submits): refused, old name kept everywhere.
  await page.getByRole('button', { name: 'Rename board', exact: true }).click()
  await nameField.fill('   ')
  await nameField.press('Enter')
  await expect(alert).toContainText('Board name must be 1–60 characters')
  await expect(nameField).toHaveAttribute('aria-invalid', 'true')
  await expect(switcher.getByRole('option')).toHaveText(['Launch v2', SECOND_BOARD_NAME])
  expect(await readSavedBoardNames(page)).toEqual(['Launch v2', SECOND_BOARD_NAME])

  await renameForm.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expectOpenBoard(page, SECOND_BOARD_NAME)

  // Reload: the other board is still open and the switcher still shows 'Launch v2'.
  await page.reload()
  await expectOpenBoard(page, SECOND_BOARD_NAME)
  await expect(switcher.getByRole('option')).toHaveText(['Launch v2', SECOND_BOARD_NAME])
})

test('test_AC_4_a_61_character_rename_is_refused_and_names_stay', async ({ page }) => {
  await openAppWithTwoBoards(page)
  const switcher = page.getByRole('combobox', { name: 'Board', exact: true })
  const { nameField, alert } = findRenameParts(page)

  await page.getByRole('button', { name: 'Rename board', exact: true }).click()
  await nameField.fill('n'.repeat(61))
  await nameField.press('Enter')

  await expect(alert).toContainText('Board name must be 1–60 characters')
  await expect(nameField).toHaveAttribute('aria-invalid', 'true')
  await expect(switcher.getByRole('option')).toHaveText(['Product launch', SECOND_BOARD_NAME])
  expect(await readSavedBoardNames(page)).toEqual(['Product launch', SECOND_BOARD_NAME])
})

test('test_AC_4_escape_cancels_a_rename_and_keeps_the_old_name', async ({ page }) => {
  await openAppWithTwoBoards(page)
  const { nameField } = findRenameParts(page)

  await page.getByRole('button', { name: 'Rename board', exact: true }).click()
  await nameField.fill('Not kept')
  await nameField.press('Escape')

  await expect(nameField).toBeHidden()
  await expectOpenBoard(page, 'Product launch')
  expect(await readSavedBoardNames(page)).toEqual(['Product launch', SECOND_BOARD_NAME])
})
