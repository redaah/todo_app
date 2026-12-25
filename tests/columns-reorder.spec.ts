import { expect, test, type Page } from '@playwright/test'
import { buildColumnBoardRows, toColumnSeedId } from './helpers/column-board-rows'
import {
  findColumnHeadings,
  findColumnRegion,
  openColumnBoard,
  pickUpColumnByKeyboard,
  readSavedBoardColumns,
} from './helpers/column-board-page'
import { readLanesRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard } from './helpers/open-lanes-app'

const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'A', cardTitles: ['Card A'] },
    { name: 'B', cardTitles: ['Card B'] },
    { name: 'C', cardTitles: ['Card C'] },
  ],
})
const COLUMN_IDS = { A: toColumnSeedId(1), B: toColumnSeedId(2), C: toColumnSeedId(3) }

function findMoveHandle(page: Page, columnName: string) {
  return findColumnRegion(page, columnName).getByRole('button', {
    name: 'Move column',
    exact: true,
  })
}

async function expectSavedOrder(page: Page, names: (keyof typeof COLUMN_IDS)[]) {
  await expect
    .poll(async () => (await readSavedBoardColumns(page)).map(({ id, position }) => [id, position]))
    .toEqual(names.map((name, index) => [COLUMN_IDS[name], index]))
}

// Reduced motion first, so the handle boxes are not read while columns slide.
// The lift is awaited on state (aria-pressed), not on a fixed sleep.
async function dragColumnByMouse(page: Page, fromName: string, toName: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const fromBox = await findMoveHandle(page, fromName).boundingBox()
  const toBox = await findMoveHandle(page, toName).boundingBox()
  if (!fromBox || !toBox) throw new Error('Move column handle not on screen')
  const startX = fromBox.x + fromBox.width / 2
  const startY = fromBox.y + fromBox.height / 2
  await page.mouse.move(startX, startY)
  await page.mouse.down()
  await page.mouse.move(startX + 10, startY)
  await expect(page.locator('[aria-pressed="true"]').first()).toBeAttached()
  await page.mouse.move(toBox.x + toBox.width / 4, toBox.y + toBox.height / 2, { steps: 15 })
  await page.mouse.up()
}

test('test_AC_4_keyboard_move_mouse_drag_and_escape_then_reload_keep_columns_and_cards', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  const headings = findColumnHeadings(page)
  await expect(headings).toHaveText(['A', 'B', 'C'])

  // Keyboard: B one place left.
  await pickUpColumnByKeyboard(page, 'B')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Space')
  await expect(page.locator('[aria-pressed="true"]')).toHaveCount(0)
  await expect(headings).toHaveText(['B', 'A', 'C'])
  await expectSavedOrder(page, ['B', 'A', 'C'])

  // Mouse: C dropped on B's place.
  await dragColumnByMouse(page, 'C', 'B')
  await expect.poll(() => headings.allTextContents()).toEqual(['C', 'B', 'A'])
  await expectSavedOrder(page, ['C', 'B', 'A'])

  // Keyboard move of A, moved one place, then Escape: A goes back, nothing is saved.
  await pickUpColumnByKeyboard(page, 'A')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Escape')
  await expect(page.locator('[aria-pressed="true"]')).toHaveCount(0)
  await expect(headings).toHaveText(['C', 'B', 'A'])
  await expectSavedOrder(page, ['C', 'B', 'A'])

  // Reload: same order, each card still in its own column (cards rows untouched).
  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  await expect(headings).toHaveText(['C', 'B', 'A'])
  for (const name of ['A', 'B', 'C']) {
    const region = findColumnRegion(page, name)
    await expect(region).toContainText(`Card ${name}`)
    for (const other of ['A', 'B', 'C'].filter((otherName) => otherName !== name)) {
      await expect(region).not.toContainText(`Card ${other}`)
    }
  }
  await expectSavedOrder(page, ['C', 'B', 'A'])
  expect(await readLanesRows(page, 'cards')).toEqual(expect.arrayContaining(ROWS.cards))
})
