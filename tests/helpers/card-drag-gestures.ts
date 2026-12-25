import { expect, type Locator, type Page } from '@playwright/test'
import { findColumnRegion } from './column-board-page'

// Page-level steps for the card specs (F3): read card order, find tiles, drag by mouse and
// keyboard (touch steps are in card-touch-drag.ts). Every step waits on state (aria-pressed,
// a painted frame, a still box), never on fixed sleeps.

export interface ScreenPoint {
  x: number
  y: number
}

/** The card list of one column: `<ol aria-label="Cards in {name}">`. */
function findColumnCardList(page: Page, columnName: string): Locator {
  return findColumnRegion(page, columnName).getByRole('list', {
    name: `Cards in ${columnName}`,
    exact: true,
  })
}

/**
 * The card titles in one column, top to bottom ([] if empty; a `<li>` with no tile gives '').
 * Title rule (F3 screen spec, "Card tile"): each `<li>` directly in the list holds one tile
 * `[role="button"][aria-roledescription="card"]` whose `aria-labelledby` points at the title
 * span; the title is that span's trimmed text. Chips, meta row and hidden text are never read.
 */
export async function readColumnCardTitles(page: Page, columnName: string): Promise<string[]> {
  const items = findColumnCardList(page, columnName).locator(':scope > li')
  return items.evaluateAll((elements) =>
    elements.map((item) => {
      const tile = item.querySelector('[role="button"][aria-roledescription="card"]')
      const ids = tile?.getAttribute('aria-labelledby')?.split(/\s+/).filter(Boolean) ?? []
      return ids
        .map((id) => document.getElementById(id)?.textContent ?? '')
        .join(' ')
        .trim()
    }),
  )
}

/** The focusable tile of a card, found by its title inside any card list (never the overlay). */
export function findCardTile(page: Page, cardTitle: string): Locator {
  return page
    .getByRole('main')
    .getByRole('list', { name: /^Cards in / })
    .getByRole('button', { name: cardTitle, exact: true })
}

/** Centre of a locator, or the point `fractionDown` of its height from the top. */
export async function findPointInBox(locator: Locator, fractionDown = 0.5): Promise<ScreenPoint> {
  const box = await locator.boundingBox()
  if (!box) throw new Error('Drag target not on screen')
  return { x: box.x + box.width / 2, y: box.y + box.height * fractionDown }
}

/** Centre of the part of a locator that lies inside the viewport. */
export async function findVisibleCentre(page: Page, locator: Locator): Promise<ScreenPoint> {
  const box = await locator.boundingBox()
  const viewport = page.viewportSize()
  if (!box || !viewport) throw new Error('Drag target not on screen')
  const left = Math.max(box.x, 0)
  const right = Math.min(box.x + box.width, viewport.width)
  const top = Math.max(box.y, 0)
  const bottom = Math.min(box.y + box.height, viewport.height)
  if (right <= left || bottom <= top) throw new Error('Drag target is scrolled out of view')
  return { x: (left + right) / 2, y: (top + bottom) / 2 }
}

/** Resolves after the browser has painted two more frames (dnd-kit has seen the last move). */
export async function waitForPaintedFrames(page: Page) {
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
}

/** Mouse down at the tile centre, 10px nudge (the card lifts), 15 steps to the target, up. */
export async function dragCardByMouse(page: Page, cardTitle: string, target: ScreenPoint) {
  const start = await findPointInBox(findCardTile(page, cardTitle))
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(start.x + 10, start.y)
  await expect(findCardTile(page, cardTitle)).toHaveAttribute('aria-pressed', 'true')
  await page.mouse.move(target.x, target.y, { steps: 15 })
  await waitForPaintedFrames(page)
  await page.mouse.up()
}

/** Focuses the tile and presses Space; waits until dnd-kit marks it lifted. */
export async function pickUpCardByKeyboard(page: Page, cardTitle: string) {
  const tile = findCardTile(page, cardTitle)
  await tile.focus()
  await page.keyboard.press('Space')
  await expect(findCardTile(page, cardTitle)).toHaveAttribute('aria-pressed', 'true')
}
