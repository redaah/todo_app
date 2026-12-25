import { expect, test, type Page } from '@playwright/test'
import { buildColumnBoardRows, COLUMN_BOARD_ID } from './helpers/column-board-rows'
import {
  findColumnHeadings,
  findColumnRegion,
  openColumnBoard,
  readSavedBoardColumns,
} from './helpers/column-board-page'
import { expectOpenBoard } from './helpers/open-lanes-app'

// The add field is the only "Column name" field while no rename form is open.
function findAddColumnParts(page: Page) {
  const nameField = page.getByRole('textbox', { name: 'Column name', exact: true })
  const addForm = page.locator('form').filter({ has: nameField })
  return {
    nameField,
    addButton: addForm.getByRole('button', { name: 'Add column', exact: true }),
    alert: addForm.getByRole('alert'),
  }
}

test('test_AC_1_blank_name_is_refused_and_a_padded_name_is_added_last_and_kept', async ({
  page,
}) => {
  const rows = buildColumnBoardRows({
    columns: [
      { name: 'A', cardTitles: [] },
      { name: 'B', cardTitles: [] },
    ],
  })
  await openColumnBoard(page, rows)
  const headings = findColumnHeadings(page)
  const { nameField, addButton, alert } = findAddColumnParts(page)
  await expect(headings).toHaveText(['A', 'B'])

  // '   ' (Enter submits): the error shows at once, the typed text stays, nothing is added.
  await nameField.fill('   ')
  await nameField.press('Enter')
  await expect(alert).toHaveText('Column name must be 1–60 characters')
  await expect(nameField).toHaveAttribute('aria-invalid', 'true')
  await expect(nameField).toHaveValue('   ')
  await expect(nameField).toBeFocused()
  await expect(headings).toHaveText(['A', 'B'])
  expect((await readSavedBoardColumns(page)).map((column) => column.name)).toEqual(['A', 'B'])

  // '  Review ': saved trimmed as the last column; field cleared and still focused.
  await nameField.fill('  Review ')
  await addButton.click()
  await expect(headings).toHaveText(['A', 'B', 'Review'])
  await expect(findColumnRegion(page, 'Review')).toBeVisible()
  await expect(nameField).toHaveValue('')
  await expect(nameField).toBeFocused()
  await expect(alert).toHaveCount(0)

  // Reload: A, B, Review; positions 0..2 in the database.
  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  await expect(headings).toHaveText(['A', 'B', 'Review'])
  const savedColumns = await readSavedBoardColumns(page)
  expect(savedColumns.map(({ name, position }) => ({ name, position }))).toEqual([
    { name: 'A', position: 0 },
    { name: 'B', position: 1 },
    { name: 'Review', position: 2 },
  ])
  expect(savedColumns[2]).toMatchObject({ boardId: COLUMN_BOARD_ID, cardLimit: null })
})

test('test_AC_1_a_61_character_name_is_refused_and_nothing_is_added', async ({ page }) => {
  await openColumnBoard(page, buildColumnBoardRows({ columns: [{ name: 'A', cardTitles: [] }] }))
  const { nameField, addButton, alert } = findAddColumnParts(page)

  await nameField.fill(`  ${'n'.repeat(61)}  `)
  await addButton.click()

  await expect(alert).toHaveText('Column name must be 1–60 characters')
  await expect(findColumnHeadings(page)).toHaveText(['A'])
  expect(await readSavedBoardColumns(page)).toHaveLength(1)
})

test('test_AC_1_empty_board_shows_the_empty_state_and_adds_the_first_column', async ({ page }) => {
  await openColumnBoard(page, buildColumnBoardRows({ columns: [] }))
  const board = page.getByRole('main')
  const { nameField, addButton } = findAddColumnParts(page)

  await expect(board.getByRole('heading', { level: 3, name: 'No columns yet' })).toBeVisible()
  await expect(
    board.getByText('Add a column for each step of your work, like To do, Doing and Done.'),
  ).toBeVisible()
  await expect(nameField).toHaveCount(1)

  await nameField.fill('To do')
  await addButton.click()

  await expect(findColumnHeadings(page)).toHaveText(['To do'])
  await expect(board.getByText('No columns yet')).toHaveCount(0)
  await expect(findColumnRegion(page, 'To do').getByText('No cards yet')).toBeVisible()
  await expect(nameField).toBeFocused()
})
