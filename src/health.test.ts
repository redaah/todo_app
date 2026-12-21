import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from './app.js'
import { openDatabaseConnection } from './services/database/index.js'

describe('GET /health', () => {
  let database: DatabaseSync

  beforeEach(() => {
    database = openDatabaseConnection(':memory:')
  })

  afterEach(() => {
    if (database.isOpen) database.close()
  })

  it('answers 200 with status ok (in-process)', async () => {
    const response = await createApp(database).request('/health')
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ status: 'ok' })
  })
})
