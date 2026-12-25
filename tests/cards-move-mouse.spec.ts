import { expect, test, type Page } from '@playwright/test'
import {
  dragCardByMouse,
  findCardTile,
  findPointInBox,
  readColumnCardTitles,
} from './helpers/card-drag-gestures'
import { buildColumnBoardRows, COLUMN_BOARD_ID, toColumnSeedId } from './helpers/column-board-rows'
import { findColumnRegion, openColumnBoard } from './helpers/column-board-page'
import { readLanesRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard } from './helpers/open-lanes-app'

const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'A', cardTitles: ['a1', 'a2'] },
    { name: 'B', cardTitles: ['b1', 'b2'] },
    { name: 'C', cardTitles: [] },
  ],
})
const COLUMN_IDS = { A: toColumnSeedId(1), B: toColumnSeedId(2), C: toColumnSeedId(3) }

async function readBoardOrder(page: Page) {
  return {
    A: await readColumnCardTitles(page, 'A'),
    B: await readColumnCardTitles(page, 'B'),
    C: await readColumnCardTitles(page, 'C'),
  }
}

/** Saved [title, position] per column, sorted by position. */
async function readSavedOrder(page: Page) {
  const cards = await readLanesRows(page, 'cards')
  const savedIn = (columnId: string) =>
    cards
      .filter((card) => card.columnId === columnId)
      .sort((left, right) => Number(left.position) - Number(right.position))
      .map(({ title, position }) => [title, position])
  return { A: savedIn(COLUMN_IDS.A), B: savedIn(COLUMN_IDS.B), C: savedIn(COLUMN_IDS.C) }
}

const FINAL_ORDER = { A: [], B: ['b1', 'a1', 'b2'], C: ['a2'] }
const FINAL_SAVED = {
  A: [],
  B: [
    ['b1', 0],
    ['a1', 1],
    ['b2', 2],
  ],
  C: [['a2', 0]],
}

test('test_AC_3_mouse_drags_between_cards_and_into_an_empty_column_survive_a_reload', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  await expect.poll(() => readBoardOrder(page)).toEqual({ A: ['a1', 'a2'], B: ['b1', 'b2'], C: [] })
  const emptyBox = findColumnRegion(page, 'C').getByText('No cards yet', { exact: true })
  await expect(emptyBox).toBeVisible()

  // a1 to between b1 and b2: drop 25% down b2's tile.
  await dragCardByMouse(page, 'a1', await findPointInBox(findCardTile(page, 'b2'), 0.25))
  await expect.poll(() => readBoardOrder(page)).toEqual({ A: ['a2'], B: ['b1', 'a1', 'b2'], C: [] })

  // a2 into empty C: drop on the centre of its "No cards yet" box.
  await dragCardByMouse(page, 'a2', await findPointInBox(emptyBox))
  await expect.poll(() => readBoardOrder(page)).toEqual(FINAL_ORDER)
  await expect(findColumnRegion(page, 'C').getByText('No cards yet', { exact: true })).toHaveCount(
    0,
  )
  await expect(findColumnRegion(page, 'A').getByText('No cards yet', { exact: true })).toBeVisible()
  await expect.poll(() => readSavedOrder(page)).toEqual(FINAL_SAVED)

  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  await expect.poll(() => readBoardOrder(page)).toEqual(FINAL_ORDER)
  expect(await readSavedOrder(page)).toEqual(FINAL_SAVED)
  const boardCards = (await readLanesRows(page, 'cards')).filter(
    (card) => card.boardId === COLUMN_BOARD_ID,
  )
  expect(boardCards).toHaveLength(ROWS.cards.length)
})

test('test_AC_3_dropping_outside_every_column_cancels_and_saves_nothing', async ({ page }) => {
  await openColumnBoard(page, ROWS)
  const startOrder = { A: ['a1', 'a2'], B: ['b1', 'b2'], C: [] }
  await expect.poll(() => readBoardOrder(page)).toEqual(startOrder)
  const savedBefore = await readSavedOrder(page)

  // Drop a1 on the page title, above the board.
  const pageTitle = page.getByRole('heading', { level: 1, name: 'Lanes', exact: true })
  await dragCardByMouse(page, 'a1', await findPointInBox(pageTitle))

  await expect(findCardTile(page, 'a1')).not.toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => readBoardOrder(page)).toEqual(startOrder)
  expect(await readSavedOrder(page)).toEqual(savedBefore)
})
