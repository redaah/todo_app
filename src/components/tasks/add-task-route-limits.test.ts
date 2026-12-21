// Guards added by /deploy review (ADR-002): body size cap and unreadable form bodies.
import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../../app.js'
import { openTempTaskDatabase } from '../../test-support/task-test-database.js'
import { listTasksOldestFirst } from './task-queries.js'

describe('POST /tasks body limits', () => {
  let database: DatabaseSync
  let removeTempDatabase: () => void

  beforeEach(() => {
    const tempDatabase = openTempTaskDatabase()
    database = tempDatabase.database
    removeTempDatabase = tempDatabase.removeTempDatabase
  })

  afterEach(() => {
    database.close()
    removeTempDatabase()
  })

  it('answers 413 and saves nothing when the body is over 64 KiB', async () => {
    const response = await createApp(database).request('/tasks', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: `title=${'a'.repeat(65 * 1024)}`,
    })

    expect(response.status).toBe(413)
    expect(listTasksOldestFirst(database)).toEqual([])
  })

  it('treats an unreadable multipart body as a missing title (400)', async () => {
    const response = await createApp(database).request('/tasks', {
      method: 'POST',
      headers: { 'content-type': 'multipart/form-data' },
      body: 'not a multipart body',
    })

    expect(response.status).toBe(400)
    expect(await response.text()).toContain('Title is required')
    expect(listTasksOldestFirst(database)).toEqual([])
  })
})
