import type { Page } from '@playwright/test'

// Raw IndexedDB access to the running app's 'lanes' database from a Playwright page.
// Open the app and wait for its board heading (or empty state) first, so the schema exists.
// liveQuery does not see these outside writes: reload the page after putLanesRows.

export const LANES_CONTENT_TABLES = [
  'boards',
  'columns',
  'cards',
  'labels',
  'checklistItems',
] as const
export type LanesTable = (typeof LANES_CONTENT_TABLES)[number] | 'settings'
export type LanesRow = Record<string, unknown>
export type LanesContentRows = Record<(typeof LANES_CONTENT_TABLES)[number], LanesRow[]>

/** Every row of one table, in primary-key order. */
export async function readLanesRows(page: Page, table: LanesTable): Promise<LanesRow[]> {
  return page.evaluate(async (tableName) => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('lanes')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    try {
      return await new Promise<Record<string, unknown>[]>((resolve, reject) => {
        const request = database.transaction(tableName, 'readonly').objectStore(tableName).getAll()
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
    } finally {
      database.close()
    }
  }, table)
}

/** Writes rows (insert or replace by key) into one table in one transaction. */
async function putLanesRows(page: Page, table: LanesTable, rows: LanesRow[]): Promise<void> {
  await page.evaluate(
    async ({ tableName, rowsToPut }) => {
      const database = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('lanes')
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
      try {
        await new Promise<void>((resolve, reject) => {
          const transaction = database.transaction(tableName, 'readwrite')
          for (const row of rowsToPut) transaction.objectStore(tableName).put(row)
          transaction.oncomplete = () => resolve()
          transaction.onerror = () => reject(transaction.error)
        })
      } finally {
        database.close()
      }
    },
    { tableName: table, rowsToPut: rows },
  )
}

/** All five content tables at once (not settings). */
export async function readLanesContentRows(page: Page): Promise<LanesContentRows> {
  return {
    boards: await readLanesRows(page, 'boards'),
    columns: await readLanesRows(page, 'columns'),
    cards: await readLanesRows(page, 'cards'),
    labels: await readLanesRows(page, 'labels'),
    checklistItems: await readLanesRows(page, 'checklistItems'),
  }
}

/** Puts every table of a fixture such as SECOND_BOARD_ROWS. */
export async function putLanesContentRows(page: Page, rows: LanesContentRows): Promise<void> {
  for (const table of LANES_CONTENT_TABLES) await putLanesRows(page, table, rows[table])
}
