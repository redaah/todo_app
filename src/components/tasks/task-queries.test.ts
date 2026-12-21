import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { openDatabaseConnection } from '../../services/database/index.js'
import { seedTask } from '../../test-support/task-test-database.js'
import { listTasksOldestFirst } from './task-queries.js'
import { createTasksTableIfMissing } from './task-table-schema.js'

const AT_10_00 = Date.UTC(2026, 0, 1, 10, 0)
const AT_10_05 = Date.UTC(2026, 0, 1, 10, 5)

describe('listTasksOldestFirst', () => {
  let database: DatabaseSync

  beforeEach(() => {
    database = openDatabaseConnection(':memory:')
    createTasksTableIfMissing(database)
  })

  afterEach(() => {
    if (database.isOpen) database.close()
  })

  it('test_AC_3_same_created_time_lists_lower_id_first', () => {
    seedTask(database, { id: 2, title: 'Second id', done: false, createdAtMs: AT_10_00 })
    seedTask(database, { id: 1, title: 'First id', done: false, createdAtMs: AT_10_00 })

    expect(listTasksOldestFirst(database).map((task) => task.id)).toEqual([1, 2])
  })

  it('test_AC_3_older_created_time_wins_over_lower_id', () => {
    seedTask(database, { id: 1, title: 'Newer', done: false, createdAtMs: AT_10_05 })
    seedTask(database, { id: 2, title: 'Older', done: false, createdAtMs: AT_10_00 })

    expect(listTasksOldestFirst(database).map((task) => task.title)).toEqual(['Older', 'Newer'])
  })

  it('test_AC_1_empty_table_returns_empty_list', () => {
    expect(listTasksOldestFirst(database)).toEqual([])
  })

  it('test_AC_2_maps_rows_to_tasks_with_boolean_done', () => {
    seedTask(database, { id: 7, title: 'Call Bob', done: false, createdAtMs: AT_10_00 })
    seedTask(database, { id: 8, title: 'Buy milk', done: true, createdAtMs: AT_10_05 })

    expect(listTasksOldestFirst(database)).toEqual([
      { id: 7, title: 'Call Bob', done: false, createdAtMs: AT_10_00 },
      { id: 8, title: 'Buy milk', done: true, createdAtMs: AT_10_05 },
    ])
  })
})

describe('createTasksTableIfMissing', () => {
  it('test_AC_1_running_twice_keeps_existing_tasks', () => {
    const database = openDatabaseConnection(':memory:')
    try {
      createTasksTableIfMissing(database)
      seedTask(database, { title: 'Call Bob', done: false, createdAtMs: AT_10_00 })
      createTasksTableIfMissing(database)

      expect(listTasksOldestFirst(database).map((task) => task.title)).toEqual(['Call Bob'])
    } finally {
      database.close()
    }
  })
})
