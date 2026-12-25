import { expect, test, type Page } from '@playwright/test'
import { readLanesContentRows, readLanesRows } from './helpers/lanes-indexeddb'
import { openLanesAppOnBoard } from './helpers/open-lanes-app'

const NO_CONTENT_ROWS = { boards: [], columns: [], cards: [], labels: [], checklistItems: [] }

async function expectNoBoardsState(page: Page): Promise<void> {
  await expect(
    page.getByRole('heading', { level: 2, name: 'No boards yet', exact: true }),
  ).toBeVisible()
  await expect(page.getByText('Create a board to start planning your work.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'New board', exact: true })).toHaveCount(1)
  await expect(page.getByRole('combobox', { name: 'Board', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Rename board', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Delete board', exact: true })).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1, name: 'Lanes', exact: true })).toBeVisible()
}

test('test_AC_6_deleting_the_only_board_shows_no_boards_yet_and_the_sample_never_returns', async ({
  page,
}) => {
  await openLanesAppOnBoard(page, 'Product launch')

  await page.getByRole('button', { name: 'Delete board', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Delete board?' })
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click()

  await expectNoBoardsState(page)
  await expect(page.getByRole('heading', { level: 2, name: 'No boards yet' })).toBeFocused()
  expect(await readLanesContentRows(page)).toEqual(NO_CONTENT_ROWS)

  await page.reload()

  await expectNoBoardsState(page)
  expect(await readLanesContentRows(page)).toEqual(NO_CONTENT_ROWS)
  expect(await readLanesRows(page, 'settings')).toContainEqual({
    key: 'sampleBoardSeeded',
    value: true,
  })
})

test('test_AC_6_the_empty_state_new_board_button_opens_the_new_board_dialog', async ({ page }) => {
  await openLanesAppOnBoard(page, 'Product launch')
  await page.getByRole('button', { name: 'Delete board', exact: true }).click()
  await page
    .getByRole('dialog', { name: 'Delete board?' })
    .getByRole('button', { name: 'Delete', exact: true })
    .click()
  await expectNoBoardsState(page)

  await page.getByRole('button', { name: 'New board', exact: true }).click()

  const dialog = page.getByRole('dialog', { name: 'New board' })
  await expect(dialog.getByLabel('Board name', { exact: true })).toBeFocused()
  await dialog.getByLabel('Board name', { exact: true }).fill('Fresh start')
  await dialog.getByRole('button', { name: 'Create board', exact: true }).click()
  await expect(
    page.getByRole('heading', { level: 2, name: 'Fresh start', exact: true }),
  ).toBeVisible()
  expect((await readLanesRows(page, 'boards')).map((board) => board.name)).toEqual(['Fresh start'])
})
