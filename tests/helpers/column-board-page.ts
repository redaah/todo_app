import { expect, type Locator, type Page } from '@playwright/test'
import { COLUMN_BOARD_ID, COLUMN_BOARD_NAME } from './column-board-rows'
import { putLanesContentRows, readLanesRows, type LanesContentRows } from './lanes-indexeddb'
import { expectOpenBoard, openLanesAppOnBoard } from './open-lanes-app'

// Page-level steps shared by the column specs (F2) and later card specs.

/** Opens the app, writes the rows, reloads, and picks 'Columns test' in the switcher.
 *  `fixedTime` is passed to openLanesAppOnBoard (default E2E_TODAY). */
export async function openColumnBoard(
  page: Page,
  rows: LanesContentRows,
  fixedTime?: Date,
): Promise<void> {
  await openLanesAppOnBoard(page, 'Product launch', fixedTime)
  await putLanesContentRows(page, rows)
  await page.reload()
  await expectOpenBoard(page, 'Product launch')
  await page
    .getByRole('combobox', { name: 'Board', exact: true })
    .selectOption({ label: COLUMN_BOARD_NAME })
  await expectOpenBoard(page, COLUMN_BOARD_NAME)
}

/** The column region named by its h3 (only while the name is shown, not during a rename). */
export function findColumnRegion(page: Page, columnName: string): Locator {
  return page.getByRole('region', { name: columnName, exact: true })
}

/** Every column section on the board, left to right, even while one is being renamed. */
function findColumnSections(page: Page): Locator {
  return page
    .getByRole('main')
    .locator('section')
    .filter({ has: page.getByRole('button', { name: 'Column actions', exact: true }) })
}

/** The one column whose rename or limit field is open (its h3 may be swapped out). */
export function findColumnWithOpenField(
  page: Page,
  fieldName: 'Column name' | 'Card limit',
): Locator {
  return findColumnSections(page).filter({
    has: page.getByRole('textbox', { name: fieldName, exact: true }),
  })
}

/** Focuses the column's "Move column" handle, presses Space, waits until it is picked up.
 *  The wait is on any aria-pressed="true" (dnd-kit sets it on the active handle): while
 *  lifted, the slot's contents are hidden and the drag overlay may repeat the column. */
export async function pickUpColumnByKeyboard(page: Page, columnName: string): Promise<void> {
  await findColumnRegion(page, columnName)
    .getByRole('button', { name: 'Move column', exact: true })
    .focus()
  await page.keyboard.press('Space')
  await expect(page.locator('[aria-pressed="true"]').first()).toBeAttached()
}

/** The column names in screen order (the h3 texts inside the board area). */
export function findColumnHeadings(page: Page): Locator {
  return page.getByRole('main').getByRole('heading', { level: 3 })
}

/** Opens the column's "Column actions" menu and picks one item. */
export async function chooseColumnAction(
  page: Page,
  column: Locator,
  actionName: 'Rename column' | 'Set limit' | 'Delete column',
): Promise<void> {
  await column.getByRole('button', { name: 'Column actions', exact: true }).click()
  const menu = page.getByRole('menu')
  await expect(menu).toBeVisible()
  await menu.getByRole('menuitem', { name: actionName, exact: true }).click()
}

/** The saved columns of 'Columns test', sorted by position. */
export async function readSavedBoardColumns(page: Page) {
  const columns = await readLanesRows(page, 'columns')
  return columns
    .filter((column) => column.boardId === COLUMN_BOARD_ID)
    .sort((left, right) => Number(left.position) - Number(right.position))
}
