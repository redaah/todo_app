import { expect, test, type Page } from '@playwright/test'
import { findCardTile, findVisibleCentre, readColumnCardTitles } from './helpers/card-drag-gestures'
import { dragCardByTouch, scrollBoardSoColumnStartsAt } from './helpers/card-touch-drag'
import { buildColumnBoardRows, toColumnSeedId } from './helpers/column-board-rows'
import { findColumnRegion, openColumnBoard } from './helpers/column-board-page'
import { readLanesRows } from './helpers/lanes-indexeddb'
import { expectOpenBoard } from './helpers/open-lanes-app'

// A 360×740 touch phone (Chromium: touch is sent through CDP).
test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true })

const ROWS = buildColumnBoardRows({
  columns: [
    { name: 'To do', cardTitles: ['Plan launch'] },
    { name: 'Doing', cardTitles: [] },
  ],
})

async function readBoardOrder(page: Page) {
  return {
    todo: await readColumnCardTitles(page, 'To do'),
    doing: await readColumnCardTitles(page, 'Doing'),
  }
}

/** The first column's add-card field is fully on screen; the page itself never scrolls sideways. */
async function expectPhoneLayoutFits(page: Page) {
  const titleField = findColumnRegion(page, 'To do').getByRole('textbox', {
    name: 'Card title',
    exact: true,
  })
  await expect(titleField).toBeVisible()
  const box = await titleField.boundingBox()
  expect(box).not.toBeNull()
  if (!box) return
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(360)
  expect(box.y + box.height).toBeLessThanOrEqual(740)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
}

test('test_AC_5_touch_drag_into_an_empty_column_on_a_360px_phone_survives_a_reload', async ({
  page,
}) => {
  await openColumnBoard(page, ROWS)
  await expect.poll(() => readBoardOrder(page)).toEqual({ todo: ['Plan launch'], doing: [] })
  await expectPhoneLayoutFits(page)

  // Scroll the board so 'Doing' starts mid-screen: the tile and the target are both visible.
  const doing = findColumnRegion(page, 'Doing')
  await scrollBoardSoColumnStartsAt(page, doing, 200)
  const start = await findVisibleCentre(page, findCardTile(page, 'Plan launch'))
  const target = await findVisibleCentre(page, doing.getByText('No cards yet', { exact: true }))

  await dragCardByTouch(page, 'Plan launch', start, target)

  await expect.poll(() => readBoardOrder(page)).toEqual({ todo: [], doing: ['Plan launch'] })
  await expect
    .poll(async () => {
      const cards = await readLanesRows(page, 'cards')
      const moved = cards.find((card) => card.title === 'Plan launch')
      return moved && { columnId: moved.columnId, position: moved.position }
    })
    .toEqual({ columnId: toColumnSeedId(2), position: 0 })

  await page.reload()
  await expectOpenBoard(page, 'Columns test')
  await expect.poll(() => readBoardOrder(page)).toEqual({ todo: [], doing: ['Plan launch'] })
  await expectPhoneLayoutFits(page)
})
