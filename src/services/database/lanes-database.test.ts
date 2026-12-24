import { afterEach, describe, expect, it } from 'vitest'
import { Dexie } from 'dexie'
import { openLanesDatabase } from './index'

const TEST_DATABASE_NAME = 'lanes-database-test'

describe('openLanesDatabase', () => {
  afterEach(async () => {
    await Dexie.delete(TEST_DATABASE_NAME)
  })

  it('opens the IndexedDB database at schema version 1', async () => {
    const database = await openLanesDatabase(TEST_DATABASE_NAME)

    expect(database.isOpen()).toBe(true)
    expect(database.verno).toBe(1)
    database.close()
  })
})
