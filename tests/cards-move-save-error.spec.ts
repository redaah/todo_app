import { expect, test, type Page } from '@playwright/test'
import { pickUpCardByKeyboard, readColumnCardTitles } from './helpers/card-drag-gestures'
import { buildColumnBoardRows, toColumnSeedId } from './helpers/column-board-rows'
import { openColumnBoard } from './helpers/column-board-page'
import { readLanesRows } from './helpers/lanes-indexeddb'

// A move whose save fails: the order goes back and a hidden status says "Couldn't save. Try again."
// The failure is made below Dexie (IndexedDB writes to 'cards' throw once switched on), so it
// works whichever Dexie call the move uses. Each test has its own browser context.
const ROWS = buildColumnBoardRows({ columns: [{ name: 'A', cardTitles: ['a1', 'a2', 'a3'] }] })

type CardWriteBlocker = { blockCardWrites?: boolean; blockedCardWrites?: number }

async function installCardWriteBlocker(page: Page) {
  await page.addInitScript(() => {
    const blocker = window as unknown as CardWriteBlocker
    blocker.blockedCardWrites = 0
    const refuse = () => {
      blocker.blockedCardWrites = (blocker.blockedCardWrites ?? 0) + 1
      throw new DOMException('Simulated storage failure', 'UnknownError')
    }
    for (const method of ['put', 'add', 'delete'] as const) {
      const original = IDBObjectStore.prototype[method] as (...args: unknown[]) => IDBRequest
      IDBObjectStore.prototype[method] = function blockCards(
        this: IDBObjectStore,
        ...args: unknown[]
      ) {
        if (blocker.blockCardWrites && this.name === 'cards') refuse()
        return original.apply(this, args)
      } as never
    }
    for (const method of ['update', 'delete'] as const) {
      const original = IDBCursor.prototype[method] as (...args: unknown[]) => IDBRequest
      IDBCursor.prototype[method] = function blockCards(this: IDBCursor, ...args: unknown[]) {
        const store = this.source instanceof IDBIndex ? this.source.objectStore : this.source
        if (blocker.blockCardWrites && store.name === 'cards') refuse()
        return original.apply(this, args)
      } as never
    }
  })
}

async function readSavedOrder(page: Page) {
  const cards = await readLanesRows(page, 'cards')
  return cards
    .filter((card) => card.columnId === toColumnSeedId(1))
    .sort((left, right) => Number(left.position) - Number(right.position))
    .map(({ title, position }) => [title, position])
}

test('test_AC_4_a_move_that_fails_to_save_goes_back_and_says_couldnt_save', async ({ page }) => {
  await installCardWriteBlocker(page)
  await openColumnBoard(page, ROWS)
  await expect.poll(() => readColumnCardTitles(page, 'A')).toEqual(['a1', 'a2', 'a3'])
  const savedBefore = await readSavedOrder(page)
  await page.evaluate(() => {
    ;(window as unknown as CardWriteBlocker).blockCardWrites = true
  })

  await pickUpCardByKeyboard(page, 'a1')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Space')

  const saveStatus = page.getByRole('status').filter({ hasText: "Couldn't save" })
  await expect(saveStatus).toHaveText("Couldn't save. Try again.")
  await expect.poll(() => readColumnCardTitles(page, 'A')).toEqual(['a1', 'a2', 'a3'])
  expect(
    await page.evaluate(() => (window as unknown as CardWriteBlocker).blockedCardWrites),
  ).toBeGreaterThan(0)
  expect(await readSavedOrder(page)).toEqual(savedBefore)
})
