import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../../app.js'
import { findOpeningTag, readElementText } from '../../test-support/read-html-tag.js'
import { openTempTaskDatabase, seedTask } from '../../test-support/task-test-database.js'

const AT_10_00 = Date.UTC(2026, 0, 1, 10, 0)

describe('POST /tasks/:id/done for a missing or invalid id', () => {
  let database: DatabaseSync
  let removeTempDatabase: () => void

  beforeEach(() => {
    const tempDatabase = openTempTaskDatabase()
    database = tempDatabase.database
    removeTempDatabase = tempDatabase.removeTempDatabase
  })

  afterEach(() => {
    if (database.isOpen) database.close()
    removeTempDatabase()
  })

  function readAllTaskRows() {
    return database.prepare('SELECT * FROM tasks ORDER BY id').all()
  }

  async function postDoneAndReadPage(rawTaskId: string) {
    const app = createApp(database)
    seedTask(database, { id: 1, title: 'Call Bob', done: false, createdAtMs: AT_10_00 })
    const rowsBefore = readAllTaskRows()
    const response = await app.request(`/tasks/${rawTaskId}/done`, { method: 'POST' })
    return { response, body: await response.text(), rowsBefore, rowsAfter: readAllTaskRows() }
  }

  it.each([
    ['test_AC_3_missing_id_999', '999'],
    ['test_AC_4_non_numeric_id_abc', 'abc'],
  ])('%s returns 404 Task not found and changes no row', async (_name, rawTaskId) => {
    const { response, body, rowsBefore, rowsAfter } = await postDoneAndReadPage(rawTaskId)

    expect(response.status).toBe(404)
    expect(response.headers.get('content-type')).toContain('text/html')
    expect(body).toMatch(/<h([1-6])\b[^>]*>\s*Task not found\s*<\/h\1>/)
    expect(rowsBefore).toHaveLength(1)
    expect(rowsAfter).toEqual(rowsBefore)
  })

  it.each([
    ['test_AC_3_page_for_999', '999'],
    ['test_AC_4_page_for_abc', 'abc'],
  ])('%s links back to tasks and never echoes the id', async (_name, rawTaskId) => {
    const { body } = await postDoneAndReadPage(rawTaskId)
    const backLink = findOpeningTag(body, 'a', 'href="/"')

    expect(backLink).not.toBe('')
    expect(readElementText(body, 'a', 'href="/"')?.trim()).toBe('Back to tasks')
    expect(body).not.toContain(rawTaskId)
  })
})
