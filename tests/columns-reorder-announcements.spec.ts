import { expect, test } from '@playwright/test'
import { buildColumnBoardRows } from './helpers/column-board-rows'
import { findColumnHeadings, findColumnRegion, openColumnBoard } from './helpers/column-board-page'

// Screen-reader copy for a keyboard column move, exactly as in the F2 screen spec.
const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'A', cardTitles: [] },
    { name: 'Doing', cardTitles: [] },
    { name: 'C', cardTitles: [] },
  ],
})

test('test_AC_4_move_column_handle_describes_the_keyboard_move', async ({ page }) => {
  await openColumnBoard(page, ROWS)

  const handle = findColumnRegion(page, 'Doing').getByRole('button', { name: 'Move column' })

  await expect(handle).toHaveAttribute('title', 'Move column')
  await expect(handle).toHaveAccessibleDescription(
    'To move a column, press Space or Enter. Use the left and right arrow keys to move it. ' +
      'Press Space or Enter to drop it, or Escape to cancel.',
  )
})

test('test_AC_4_keyboard_move_announces_pick_up_move_drop_and_cancel', async ({ page }) => {
  await openColumnBoard(page, ROWS)
  const handleOf = (name: string) =>
    findColumnRegion(page, name).getByRole('button', { name: 'Move column', exact: true })
  // A live region (role="status") whose whole text is the announcement; .first() because the
  // same words may also sit in a second status region for a moment.
  const announced = (text: string) =>
    page
      .getByRole('status')
      .filter({ hasText: new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) })
      .first()

  await handleOf('Doing').focus()
  await page.keyboard.press('Space')
  await expect(announced('Picked up column Doing. Position 2 of 3.')).toBeAttached()
  await page.keyboard.press('ArrowLeft')
  await expect(announced('Column Doing is now at position 1 of 3.')).toBeAttached()
  await page.keyboard.press('Space')
  await expect(announced('Column Doing dropped at position 1 of 3.')).toBeAttached()
  await expect(findColumnHeadings(page)).toHaveText(['Doing', 'A', 'C'])

  await handleOf('C').focus()
  await page.keyboard.press('Space')
  await expect(announced('Picked up column C. Position 3 of 3.')).toBeAttached()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Escape')
  await expect(announced('Move cancelled. Column C is back at position 3 of 3.')).toBeAttached()
  await expect(findColumnHeadings(page)).toHaveText(['Doing', 'A', 'C'])
})
