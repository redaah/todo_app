import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../../app.js'
import { openTempTaskDatabase, seedTask } from '../../test-support/task-test-database.js'
import { listTasksOldestFirst } from './task-queries.js'

const AT_10_00 = Date.UTC(2026, 0, 1, 10, 0)
const AT_10_05 = Date.UTC(2026, 0, 1, 10, 5)

describe('POST /tasks/:id/done for an existing task', () => {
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

  function postDone(app: ReturnType<typeof createApp>, rawTaskId: string) {
    return app.request(`/tasks/${rawTaskId}/done`, { method: 'POST' })
  }

  it('test_AC_2_marks_open_task_done_and_redirects_303_to_home', async () => {
    const app = createApp(database)
    const taskAId = seedTask(database, { title: 'Task A', done: false, createdAtMs: AT_10_00 })
    const taskBId = seedTask(database, { title: 'Task B', done: false, createdAtMs: AT_10_05 })

    // Completes the SECOND task, so an update hard-coded to id 1 or missing WHERE fails.
    const response = await postDone(app, String(taskBId))

    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe('/')
    expect(listTasksOldestFirst(database)).toEqual([
      { id: taskAId, title: 'Task A', done: false, createdAtMs: AT_10_00 },
      { id: taskBId, title: 'Task B', done: true, createdAtMs: AT_10_05 },
    ])
  })

  it('test_AC_5_already_done_task_redirects_303_and_stays_done', async () => {
    const app = createApp(database)
    const taskId = seedTask(database, { title: 'Buy milk', done: true, createdAtMs: AT_10_00 })

    const response = await postDone(app, String(taskId))

    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe('/')
    expect(listTasksOldestFirst(database)).toEqual([
      { id: taskId, title: 'Buy milk', done: true, createdAtMs: AT_10_00 },
    ])
  })

  it('test_AC_5_posting_twice_keeps_task_done', async () => {
    const app = createApp(database)
    const taskId = seedTask(database, { title: 'Buy milk', done: false, createdAtMs: AT_10_00 })

    const firstResponse = await postDone(app, String(taskId))
    const secondResponse = await postDone(app, String(taskId))

    expect(firstResponse.status).toBe(303)
    expect(secondResponse.status).toBe(303)
    expect(secondResponse.headers.get('location')).toBe('/')
    expect(listTasksOldestFirst(database).map((task) => task.done)).toEqual([true])
  })

  it.each([
    ['test_AC_4_leading_zero_id_01', '01', 1],
    ['test_AC_4_exponent_id_1e3', '1e3', 1000],
  ])('%s is not found and changes nothing', async (_name, rawTaskId, looseId) => {
    const app = createApp(database)
    seedTask(database, { id: looseId, title: 'Task A', done: false, createdAtMs: AT_10_00 })

    const response = await postDone(app, rawTaskId)

    // The app's own 404 page, not Hono's plain-text "404 Not Found" for a missing route.
    expect(response.status).toBe(404)
    expect(response.headers.get('content-type')).toContain('text/html')
    expect(await response.text()).toMatch(/<h([1-6])\b[^>]*>\s*Task not found\s*<\/h\1>/)
    expect(listTasksOldestFirst(database).map((task) => task.done)).toEqual([false])
  })
})
