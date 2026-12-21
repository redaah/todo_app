import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { createApp } from '../../app.js'
import { openTempTaskDatabase, seedTask } from '../../test-support/task-test-database.js'

function readSqliteErrorForMissingTable(database: DatabaseSync): string {
  try {
    database.prepare('SELECT id FROM tasks').all()
  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }
  throw new Error('Expected reading the dropped tasks table to fail')
}

function describeLoggedArgument(argument: unknown): string {
  if (argument instanceof Error) return `${argument.message}\n${String(argument.cause ?? '')}`
  return typeof argument === 'string' ? argument : JSON.stringify(argument)
}

describe('GET / when tasks cannot be read', () => {
  let database: DatabaseSync
  let removeTempDatabase: () => void
  let consoleErrorSpy: MockInstance<typeof console.error>

  beforeEach(() => {
    const tempDatabase = openTempTaskDatabase()
    database = tempDatabase.database
    removeTempDatabase = tempDatabase.removeTempDatabase
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(() => {
    consoleErrorSpy.mockRestore()
    if (database.isOpen) database.close()
    removeTempDatabase()
  })

  it('test_AC_5_dropped_table_answers_500_without_internal_details', async () => {
    const app = createApp(database)
    seedTask(database, { title: 'Call Bob', done: false, createdAtMs: Date.UTC(2026, 0, 1, 10, 0) })
    database.exec('DROP TABLE tasks')
    const sqliteMessage = readSqliteErrorForMissingTable(database)

    const response = await app.request('/')
    const body = await response.text()

    expect(response.status).toBe(500)
    expect(response.headers.get('content-type')).toContain('text/html')
    expect(body).toContain('Could not load tasks')
    expect(sqliteMessage.length).toBeGreaterThan(0)
    expect(body).not.toContain(sqliteMessage)
    expect(body).not.toContain('.ts')
    expect(body).not.toMatch(/^ {4}at /m)
  })

  it('test_AC_5_error_page_shows_no_list_and_no_empty_text', async () => {
    const app = createApp(database)
    database.exec('DROP TABLE tasks')

    const body = await (await app.request('/')).text()

    expect(body).not.toContain('data-testid="task-row"')
    expect(body).not.toContain('No tasks yet')
  })

  it('test_AC_5_logs_the_real_error_to_stderr', async () => {
    const app = createApp(database)
    database.exec('DROP TABLE tasks')
    const sqliteMessage = readSqliteErrorForMissingTable(database)

    await app.request('/')

    const loggedText = consoleErrorSpy.mock.calls.flat().map(describeLoggedArgument).join('\n')
    expect(loggedText).toContain(sqliteMessage)
  })
})
