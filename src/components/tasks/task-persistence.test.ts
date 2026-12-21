// F4 AC-1: tasks live in the database file, not in memory. App 1 writes through its routes,
// its connection is closed, and a brand-new app on a new connection to the same file reads them.
import type { DatabaseSync } from 'node:sqlite'
import { afterEach, describe, expect, it } from 'vitest'
import { createApp } from '../../app.js'
import { openDatabaseConnection } from '../../services/database/index.js'
import { readTaskRowsFromHtml } from '../../test-support/read-task-rows-from-html.js'
import { openTempTaskDatabase } from '../../test-support/task-test-database.js'

const openConnections: DatabaseSync[] = []
let removeTempDatabase: () => void = () => {}

afterEach(() => {
  try {
    for (const connection of openConnections.splice(0)) {
      if (connection.isOpen) connection.close()
    }
  } finally {
    removeTempDatabase()
    removeTempDatabase = () => {}
  }
})

function postNewTask(app: ReturnType<typeof createApp>, title: string) {
  return app.request('/tasks', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ title }).toString(),
  })
}

function readTaskIdByTitle(database: DatabaseSync, title: string): number {
  const row = database.prepare('SELECT id FROM tasks WHERE title = ?').get(title)
  if (!row) throw new Error(`No task row titled ${title}`)
  return Number(row.id)
}

describe('tasks survive closing the database connection', () => {
  it('test_AC_1_new_app_on_same_file_lists_first_open_then_second_done', async () => {
    const tempDatabase = openTempTaskDatabase()
    removeTempDatabase = tempDatabase.removeTempDatabase
    const firstConnection = tempDatabase.database
    openConnections.push(firstConnection)
    const firstApp = createApp(firstConnection)
    expect((await postNewTask(firstApp, 'First')).status).toBe(303)
    expect((await postNewTask(firstApp, 'Second')).status).toBe(303)
    const secondTaskId = readTaskIdByTitle(firstConnection, 'Second')
    const doneResponse = await firstApp.request(`/tasks/${secondTaskId}/done`, { method: 'POST' })
    expect(doneResponse.status).toBe(303)
    firstConnection.close()

    const secondConnection = openDatabaseConnection(tempDatabase.databaseUrl)
    openConnections.push(secondConnection)
    const storedRows = secondConnection.prepare('SELECT title, done FROM tasks ORDER BY id').all()
    expect(storedRows.map((row) => [row.title, Number(row.done)])).toEqual([
      ['First', 0],
      ['Second', 1],
    ])
    const response = await createApp(secondConnection).request('/')
    const rows = readTaskRowsFromHtml(await response.text())

    expect(response.status).toBe(200)
    expect(rows.map((row) => row.titleHtml.trim())).toEqual(['First', 'Second'])
    expect(rows[0]?.checkboxChecked).toBe(false)
    expect(rows[1]?.checkboxChecked).toBe(true)
    expect(rows[1]?.checkboxDisabled).toBe(true)
  })
})
