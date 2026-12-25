import { afterEach, describe, expect, it } from 'vitest'
import { Dexie } from 'dexie'
import { openLanesDatabase, type LanesDatabase } from './index'

const TEST_DATABASE_NAME = `lanes-test-${crypto.randomUUID()}`
let openDatabase: LanesDatabase | undefined

async function openTestDatabase(): Promise<LanesDatabase> {
  openDatabase = await openLanesDatabase(TEST_DATABASE_NAME)
  return openDatabase
}

function readIndexNames(database: LanesDatabase, tableName: string): string[] {
  return database.table(tableName).schema.indexes.map((index) => index.name)
}

describe('openLanesDatabase', () => {
  afterEach(async () => {
    openDatabase?.close()
    openDatabase = undefined
    await Dexie.delete(TEST_DATABASE_NAME)
  })

  it('opens the IndexedDB database at schema version 2', async () => {
    const database = await openTestDatabase()

    expect(database.isOpen()).toBe(true)
    expect(database.verno).toBe(2)
  })

  it('declares the six Lanes tables', async () => {
    const database = await openTestDatabase()

    expect(database.tables.map((table) => table.name).sort()).toEqual([
      'boards',
      'cards',
      'checklistItems',
      'columns',
      'labels',
      'settings',
    ])
  })

  it('keys settings by key and other tables by id, with the ordering indexes', async () => {
    const database = await openTestDatabase()

    expect(database.table('settings').schema.primKey.name).toBe('key')
    expect(database.table('boards').schema.primKey.name).toBe('id')
    expect(readIndexNames(database, 'boards')).toContain('position')
    expect(readIndexNames(database, 'columns')).toEqual(
      expect.arrayContaining(['boardId', '[boardId+position]']),
    )
    expect(readIndexNames(database, 'cards')).toEqual(
      expect.arrayContaining(['boardId', 'columnId', '[columnId+position]']),
    )
    expect(readIndexNames(database, 'labels')).toContain('boardId')
    expect(readIndexNames(database, 'checklistItems')).toEqual(
      expect.arrayContaining(['cardId', '[cardId+position]']),
    )
  })
})
