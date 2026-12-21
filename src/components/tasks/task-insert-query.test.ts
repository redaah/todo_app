import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { openDatabaseConnection } from '../../services/database/index.js'
import { seedTask } from '../../test-support/task-test-database.js'
import { insertTask, listTasksOldestFirst } from './task-queries.js'
import { createTasksTableIfMissing } from './task-table-schema.js'

const AT_10_00 = Date.UTC(2026, 0, 1, 10, 0)
const AT_10_05 = Date.UTC(2026, 0, 1, 10, 5)

describe('insertTask', () => {
  let database: DatabaseSync

  beforeEach(() => {
    database = openDatabaseConnection(':memory:')
    createTasksTableIfMissing(database)
  })

  afterEach(() => {
    if (database.isOpen) database.close()
  })

  it('test_AC_4_returns_new_open_task_with_given_time', () => {
    const existingId = seedTask(database, { title: 'Call Bob', done: false, createdAtMs: AT_10_00 })

    const task = insertTask(database, 'Buy milk', AT_10_05)

    expect(task).toEqual({ id: task.id, title: 'Buy milk', done: false, createdAtMs: AT_10_05 })
    expect(task.id).toBeGreaterThan(existingId)
  })

  it('test_AC_4_adds_exactly_one_row_that_the_list_returns', () => {
    seedTask(database, { title: 'Call Bob', done: true, createdAtMs: AT_10_00 })

    const task = insertTask(database, 'Buy milk', AT_10_05)

    expect(listTasksOldestFirst(database)).toEqual([
      expect.objectContaining({ title: 'Call Bob', done: true }),
      task,
    ])
  })

  it('test_AC_5_stores_emoji_title_unchanged', () => {
    const emoji = '😀'.repeat(200)

    expect(insertTask(database, emoji, AT_10_00).title).toBe(emoji)
    expect(listTasksOldestFirst(database)[0]?.title).toBe(emoji)
  })
})
