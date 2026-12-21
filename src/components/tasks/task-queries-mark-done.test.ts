import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { openDatabaseConnection } from '../../services/database/index.js'
import { seedTask } from '../../test-support/task-test-database.js'
import { findTaskById, markTaskDone } from './task-queries.js'
import { createTasksTableIfMissing } from './task-table-schema.js'

const AT_10_00 = Date.UTC(2026, 0, 1, 10, 0)
const AT_10_05 = Date.UTC(2026, 0, 1, 10, 5)

describe('findTaskById and markTaskDone', () => {
  let database: DatabaseSync

  beforeEach(() => {
    database = openDatabaseConnection(':memory:')
    createTasksTableIfMissing(database)
  })

  afterEach(() => {
    if (database.isOpen) database.close()
  })

  it('test_AC_2_find_returns_the_task_with_boolean_done', () => {
    seedTask(database, { id: 4, title: 'Call Bob', done: false, createdAtMs: AT_10_00 })
    seedTask(database, { id: 5, title: 'Buy milk', done: true, createdAtMs: AT_10_05 })

    expect(findTaskById(database, 4)).toEqual({
      id: 4,
      title: 'Call Bob',
      done: false,
      createdAtMs: AT_10_00,
    })
    expect(findTaskById(database, 5)?.done).toBe(true)
  })

  it('test_AC_3_find_returns_undefined_for_missing_id', () => {
    seedTask(database, { id: 1, title: 'Call Bob', done: false, createdAtMs: AT_10_00 })

    expect(findTaskById(database, 999)).toBeUndefined()
  })

  it('test_AC_2_mark_done_sets_only_that_task_done', () => {
    seedTask(database, { id: 1, title: 'Task A', done: false, createdAtMs: AT_10_00 })
    seedTask(database, { id: 2, title: 'Task B', done: false, createdAtMs: AT_10_05 })

    // Marks the SECOND task, so an update hard-coded to id 1 or missing WHERE fails.
    markTaskDone(database, 2)

    expect(findTaskById(database, 2)).toEqual({
      id: 2,
      title: 'Task B',
      done: true,
      createdAtMs: AT_10_05,
    })
    expect(findTaskById(database, 1)?.done).toBe(false)
  })

  it('test_AC_5_mark_done_twice_keeps_task_done', () => {
    seedTask(database, { id: 1, title: 'Task A', done: true, createdAtMs: AT_10_00 })

    markTaskDone(database, 1)
    markTaskDone(database, 1)

    expect(findTaskById(database, 1)).toEqual({
      id: 1,
      title: 'Task A',
      done: true,
      createdAtMs: AT_10_00,
    })
  })
})
