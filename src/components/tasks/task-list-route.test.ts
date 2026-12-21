import { existsSync } from 'node:fs'
import type { DatabaseSync } from 'node:sqlite'
import { afterEach, describe, expect, it } from 'vitest'
import { createApp } from '../../app.js'
import { loadConfig } from '../../config.js'
import { openDatabaseConnection } from '../../services/database/index.js'
import { readTaskRowsFromHtml } from '../../test-support/read-task-rows-from-html.js'
import {
  createTempTaskDatabasePath,
  openTempTaskDatabase,
  seedTask,
} from '../../test-support/task-test-database.js'

const AT_10_00 = Date.UTC(2026, 0, 1, 10, 0)
const AT_10_05 = Date.UTC(2026, 0, 1, 10, 5)

describe('GET / (task list)', () => {
  let database: DatabaseSync | undefined
  let removeTempDatabase: (() => void) | undefined

  afterEach(() => {
    if (database?.isOpen) database.close()
    removeTempDatabase?.()
    database = undefined
    removeTempDatabase = undefined
  })

  it('test_AC_1_fresh_database_file_shows_empty_list', async () => {
    const tempPath = createTempTaskDatabasePath()
    removeTempDatabase = tempPath.removeTempDatabase
    const config = loadConfig({
      APP_ENV: 'test',
      APP_PORT: '3000',
      DATABASE_URL: tempPath.databaseUrl,
    })
    expect(existsSync(config.databaseUrl)).toBe(false)

    database = openDatabaseConnection(config.databaseUrl)
    const response = await createApp(database).request('/')
    const body = await response.text()

    expect(existsSync(config.databaseUrl)).toBe(true)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/html')
    expect(body).toContain('No tasks yet')
    expect(readTaskRowsFromHtml(body)).toHaveLength(0)
    expect(body).not.toContain('data-testid="task-row"')
  })

  it('test_AC_2_lists_open_and_done_tasks_oldest_first', async () => {
    const tempDatabase = openTempTaskDatabase()
    database = tempDatabase.database
    removeTempDatabase = tempDatabase.removeTempDatabase
    const app = createApp(database)
    // 'Buy milk' is seeded first so it gets the LOWER id: order must come from created time.
    seedTask(database, { title: 'Buy milk', done: true, createdAtMs: AT_10_05 })
    seedTask(database, { title: 'Call Bob', done: false, createdAtMs: AT_10_00 })

    const response = await app.request('/')
    const body = await response.text()
    const rows = readTaskRowsFromHtml(body)

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/html')
    expect(rows.map((row) => row.titleHtml.trim())).toEqual(['Call Bob', 'Buy milk'])
    expect(rows.map((row) => row.checkboxChecked)).toEqual([false, true])
    expect(rows.map((row) => row.checkboxDisabled)).toEqual([false, true])
    expect(body).not.toContain('No tasks yet')
  })

  it('test_AC_4_escapes_html_in_task_titles', async () => {
    const tempDatabase = openTempTaskDatabase()
    database = tempDatabase.database
    removeTempDatabase = tempDatabase.removeTempDatabase
    const app = createApp(database)
    seedTask(database, { title: '<b>x</b>', done: false, createdAtMs: AT_10_00 })

    const response = await app.request('/')
    const body = await response.text()
    const rows = readTaskRowsFromHtml(body)

    expect(response.status).toBe(200)
    expect(rows).toHaveLength(1)
    expect(response.headers.get('content-type')).toContain('text/html')
    expect(rows[0]?.titleHtml.trim()).toBe('&lt;b&gt;x&lt;/b&gt;')
    expect(body).not.toContain('<b>x</b>')
  })
})
