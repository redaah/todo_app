import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../../app.js'
import { findOpeningTag } from '../../test-support/read-html-tag.js'
import { readTaskRowsFromHtml } from '../../test-support/read-task-rows-from-html.js'
import { openTempTaskDatabase, seedTask } from '../../test-support/task-test-database.js'
import { listTasksOldestFirst } from './task-queries.js'

const AT_10_00 = Date.UTC(2026, 0, 1, 10, 0)
const FIVE_SECONDS_MS = 5_000

describe('POST /tasks with a valid title', () => {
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

  function postTitle(title: string) {
    return createApp(database).request('/tasks', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ title }).toString(),
    })
  }

  it('test_AC_4_trims_title_saves_open_task_and_redirects_303_to_home', async () => {
    createApp(database)
    seedTask(database, { title: 'Call Bob', done: false, createdAtMs: AT_10_00 })
    const requestStartedAtMs = Date.now()

    const response = await postTitle('  Buy milk  ')
    const tasks = listTasksOldestFirst(database)
    const newTask = tasks.find((task) => task.title !== 'Call Bob')

    expect(response.status).toBe(303)
    expect(response.headers.get('location')).toBe('/')
    expect(tasks).toHaveLength(2)
    expect(newTask?.title).toBe('Buy milk')
    expect(newTask?.done).toBe(false)
    expect(newTask?.createdAtMs).toBeGreaterThanOrEqual(requestStartedAtMs)
    expect(newTask?.createdAtMs).toBeLessThanOrEqual(requestStartedAtMs + FIVE_SECONDS_MS)
  })

  it('test_AC_4_new_task_shows_as_last_unchecked_row_on_home', async () => {
    createApp(database)
    seedTask(database, { title: 'Call Bob', done: false, createdAtMs: AT_10_00 })

    await postTitle('  Buy milk  ')
    const body = await (await createApp(database).request('/')).text()
    const rows = readTaskRowsFromHtml(body)

    expect(rows.map((row) => row.titleHtml.trim())).toEqual(['Call Bob', 'Buy milk'])
    expect(rows.at(-1)?.checkboxChecked).toBe(false)
    expect(body).not.toContain('data-testid="add-task-error"')
  })

  it('test_AC_1_home_page_shows_empty_add_form_without_error', async () => {
    const response = await createApp(database).request('/')
    const body = await response.text()
    const input = findOpeningTag(body, 'input', 'id="task-title"')

    expect(response.status).toBe(200)
    expect(body).toContain('data-testid="add-task-form"')
    expect(input).toContain('name="title"')
    expect(input).toMatch(/\svalue=""/)
    expect(body).not.toContain('data-testid="add-task-error"')
  })

  it('test_AC_4_exactly_one_row_added_to_empty_list', async () => {
    const response = await postTitle('Buy milk')

    expect(response.status).toBe(303)
    expect(listTasksOldestFirst(database).map((task) => task.title)).toEqual(['Buy milk'])
  })

  it('test_AC_5_200_emoji_with_outer_spaces_is_saved_without_spaces', async () => {
    const twoHundredEmoji = '😀'.repeat(200)

    const response = await postTitle(`  ${twoHundredEmoji}  `)
    const tasks = listTasksOldestFirst(database)

    expect(response.status).toBe(303)
    expect(tasks).toHaveLength(1)
    expect(tasks[0]?.title).toBe(twoHundredEmoji)
    expect([...(tasks[0]?.title ?? '')]).toHaveLength(200)
  })

  it('test_AC_5_exactly_200_ascii_chars_is_accepted', async () => {
    const response = await postTitle('a'.repeat(200))

    expect(response.status).toBe(303)
    expect(listTasksOldestFirst(database).map((task) => task.title)).toEqual(['a'.repeat(200)])
  })
})
