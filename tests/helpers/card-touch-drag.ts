import { expect, type Locator, type Page } from '@playwright/test'
import { findCardTile, waitForPaintedFrames, type ScreenPoint } from './card-drag-gestures'

// Touch steps for the 360px phone card spec (F3), split from card-drag-gestures.ts.

/**
 * Touch press at `start` and hold until the card lifts (dnd-kit's TouchSensor waits 200ms),
 * then 15 moves to `target` and release. Chromium only: touches go through CDP.
 */
export async function dragCardByTouch(
  page: Page,
  cardTitle: string,
  start: ScreenPoint,
  target: ScreenPoint,
) {
  const session = await page.context().newCDPSession(page)
  const touchAt = (point: ScreenPoint) => [{ x: point.x, y: point.y, id: 1 }]
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: touchAt(start),
  })
  await expect(findCardTile(page, cardTitle)).toHaveAttribute('aria-pressed', 'true')
  for (let step = 1; step <= 15; step += 1) {
    const point = {
      x: start.x + ((target.x - start.x) * step) / 15,
      y: start.y + ((target.y - start.y) * step) / 15,
    }
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: touchAt(point),
    })
  }
  await waitForPaintedFrames(page)
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await session.detach()
}

/**
 * Scrolls the board's sideways scroller so this column's left edge sits at `screenX`, then
 * waits until the column stops moving. Test setup only (kept after review): a 360px screen
 * cannot show the start tile and the target column at once without it.
 */
export async function scrollBoardSoColumnStartsAt(page: Page, column: Locator, screenX: number) {
  await column.evaluate((element, targetX) => {
    let scroller = element.parentElement
    while (scroller && scroller.scrollWidth <= scroller.clientWidth) {
      scroller = scroller.parentElement
    }
    if (!scroller || scroller === document.body || scroller === document.documentElement) {
      throw new Error('No sideways scroller inside the page around the column')
    }
    const distance = element.getBoundingClientRect().left - targetX
    scroller.scrollTo({ left: scroller.scrollLeft + distance, behavior: 'instant' })
  }, screenX)
  await expect
    .poll(async () => {
      const before = (await column.boundingBox())?.x
      await waitForPaintedFrames(page)
      return before !== undefined && before === (await column.boundingBox())?.x
    })
    .toBe(true)
}
