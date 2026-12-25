import { expect, test, type Page } from '@playwright/test'
import {
  findCardTile,
  pickUpCardByKeyboard,
  readColumnCardTitles,
  waitForPaintedFrames,
} from './helpers/card-drag-gestures'
import { buildColumnBoardRows, toColumnSeedId } from './helpers/column-board-rows'
import { openColumnBoard } from './helpers/column-board-page'
import { readLanesRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard } from './helpers/open-lanes-app'

const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'A', cardTitles: ['a1', 'a2', 'a3'] },
    { name: 'B', cardTitles: [] },
  ],
})
const COLUMN_IDS = { A: toColumnSeedId(1), B: toColumnSeedId(2) }

async function readBoardOrder(page: Page) {
  return { A: await readColumnCardTitles(page, 'A'), B: await readColumnCardTitles(page, 'B') }
}

async function readSavedOrder(page: Page) {
  const cards = await readLanesRows(page, 'cards')
  const savedIn = (columnId: string) =>
    cards
      .filter((card) => card.columnId === columnId)
      .sort((left, right) => Number(left.position) - Number(right.position))
      .map(({ title, position }) => [title, position])
  return { A: savedIn(COLUMN_IDS.A), B: savedIn(COLUMN_IDS.B) }
}

async function expectDroppedAndFocused(page: Page, cardTitle: string) {
  const tile = findCardTile(page, cardTitle)
  await expect(tile).not.toHaveAttribute('aria-pressed', 'true')
  await expect(tile).toBeFocused()
}

const FINAL_ORDER = { A: ['a2', 'a1'], B: ['a3'] }
const FINAL_SAVED = {
  A: [
    ['a2', 0],
    ['a1', 1],
  ],
  B: [['a3', 0]],
}

test('test_AC_4_space_and_arrows_move_cards_escape_changes_nothing_and_reload_keeps_order', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  await expect.poll(() => readBoardOrder(page)).toEqual({ A: ['a1', 'a2', 'a3'], B: [] })

  // a1: Space, ArrowDown, Space → one place down in A.
  await pickUpCardByKeyboard(page, 'a1')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Space')
  await expectDroppedAndFocused(page, 'a1')
  await expect.poll(() => readBoardOrder(page)).toEqual({ A: ['a2', 'a1', 'a3'], B: [] })

  // a3: Space, ArrowRight, Space → into empty B (lands at position 1).
  await pickUpCardByKeyboard(page, 'a3')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Space')
  await expectDroppedAndFocused(page, 'a3')
  await expect.poll(() => readBoardOrder(page)).toEqual(FINAL_ORDER)
  await expect.poll(() => readSavedOrder(page)).toEqual(FINAL_SAVED)

  // a2: Space, ArrowRight, Escape → the move is cancelled, nothing changes or saves.
  await pickUpCardByKeyboard(page, 'a2')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Escape')
  await expectDroppedAndFocused(page, 'a2')
  await expect.poll(() => readBoardOrder(page)).toEqual(FINAL_ORDER)
  expect(await readSavedOrder(page)).toEqual(FINAL_SAVED)

  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  await expect.poll(() => readBoardOrder(page)).toEqual(FINAL_ORDER)
  expect(await readSavedOrder(page)).toEqual(FINAL_SAVED)
})

test('test_AC_4_enter_does_not_pick_up_a_card_and_arrows_at_the_edge_do_nothing', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  await expect.poll(() => readBoardOrder(page)).toEqual({ A: ['a1', 'a2', 'a3'], B: [] })

  // Enter is kept for the card editor (F4): no lift, so the ArrowDown after it moves nothing.
  await findCardTile(page, 'a1').focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowDown')
  await waitForPaintedFrames(page)
  await expect(findCardTile(page, 'a1')).not.toHaveAttribute('aria-pressed', 'true')
  expect(await readBoardOrder(page)).toEqual({ A: ['a1', 'a2', 'a3'], B: [] })

  // ArrowUp on the top card and ArrowLeft in the first column: nowhere to go.
  await page.keyboard.press('Escape')
  await pickUpCardByKeyboard(page, 'a1')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Space')
  await expectDroppedAndFocused(page, 'a1')
  await expect.poll(() => readBoardOrder(page)).toEqual({ A: ['a1', 'a2', 'a3'], B: [] })
  expect((await readSavedOrder(page)).A).toEqual([
    ['a1', 0],
    ['a2', 1],
    ['a3', 2],
  ])
})

test('test_AC_4_arrow_right_lands_at_the_same_position_in_a_filled_column_and_enter_drops', async ({
  page,
}) => {
  const rowsWithCardsInB = buildColumnBoardRows({
    columns: [
      { name: 'A', cardTitles: ['a1', 'a2', 'a3'] },
      { name: 'B', cardTitles: ['b1', 'b2'] },
    ],
  })
  await openColumnBoard(page, rowsWithCardsInB)
  await expect.poll(() => readBoardOrder(page)).toEqual({ A: ['a1', 'a2', 'a3'], B: ['b1', 'b2'] })

  // a2 is position 2 in A, so ArrowRight lands at position 2 in B; Enter drops it.
  await pickUpCardByKeyboard(page, 'a2')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expectDroppedAndFocused(page, 'a2')

  await expect.poll(() => readBoardOrder(page)).toEqual({ A: ['a1', 'a3'], B: ['b1', 'a2', 'b2'] })
  await expect
    .poll(() => readSavedOrder(page))
    .toEqual({
      A: [
        ['a1', 0],
        ['a3', 1],
      ],
      B: [
        ['b1', 0],
        ['a2', 1],
        ['b2', 2],
      ],
    })
})
