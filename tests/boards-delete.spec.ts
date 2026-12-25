import { expect, test } from '@playwright/test'
import { putLanesContentRows, readLanesContentRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard, openLanesAppOnBoard } from './helpers/open-lanes-app'
import { SECOND_BOARD_NAME, SECOND_BOARD_ROWS } from './helpers/second-board-rows'

// After the sample board is deleted only the second board is left: its rows are unchanged,
// except that boards are renumbered from 0.
const ROWS_LEFT_AFTER_DELETE = {
  ...SECOND_BOARD_ROWS,
  boards: [{ id: 'e2e-b2', name: SECOND_BOARD_NAME, position: 0 }],
}

test('test_AC_5_cancel_keeps_everything_and_delete_removes_only_the_open_board', async ({
  page,
}) => {
  await openLanesAppOnBoard(page, 'Product launch')
  await putLanesContentRows(page, SECOND_BOARD_ROWS)
  await page.reload()
  await expectOpenBoard(page, 'Product launch')
  const rowsBefore = await readLanesContentRows(page)
  expect(rowsBefore.columns.length).toBeGreaterThan(SECOND_BOARD_ROWS.columns.length)

  // Delete board, then Cancel: an in-page dialog names the board; nothing changes.
  const deleteBoardButton = page.getByRole('button', { name: 'Delete board', exact: true })
  await deleteBoardButton.click()
  const dialog = page.getByRole('dialog', { name: 'Delete board?' })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText(
    '“Product launch” and all its columns, cards, labels and checklist items will be deleted. ' +
      "This can't be undone.",
  )
  await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused()
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expect(deleteBoardButton).toBeFocused()
  await expectOpenBoard(page, 'Product launch')
  expect(await readLanesContentRows(page)).toEqual(rowsBefore)

  // Delete board, then Delete: the sample board and all its rows go; the other board opens.
  await deleteBoardButton.click()
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expectOpenBoard(page, SECOND_BOARD_NAME)
  await expect(
    page.getByRole('heading', { level: 2, name: SECOND_BOARD_NAME, exact: true }),
  ).toBeFocused()
  const switcher = page.getByRole('combobox', { name: 'Board', exact: true })
  await expect(switcher.getByRole('option')).toHaveText([SECOND_BOARD_NAME])
  expect(await readLanesContentRows(page)).toEqual(ROWS_LEFT_AFTER_DELETE)

  // Reload: still gone, the other board still open.
  await page.reload()
  await expectOpenBoard(page, SECOND_BOARD_NAME)
  expect(await readLanesContentRows(page)).toEqual(ROWS_LEFT_AFTER_DELETE)
})

test('test_AC_5_escape_closes_the_delete_dialog_and_deletes_nothing', async ({ page }) => {
  await openLanesAppOnBoard(page, 'Product launch')
  await putLanesContentRows(page, SECOND_BOARD_ROWS)
  await page.reload()
  await expectOpenBoard(page, 'Product launch')
  const rowsBefore = await readLanesContentRows(page)

  const deleteBoardButton = page.getByRole('button', { name: 'Delete board', exact: true })
  await deleteBoardButton.click()
  const dialog = page.getByRole('dialog', { name: 'Delete board?' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')

  await expect(dialog).toBeHidden()
  await expect(deleteBoardButton).toBeFocused()
  await expectOpenBoard(page, 'Product launch')
  expect(await readLanesContentRows(page)).toEqual(rowsBefore)
})
