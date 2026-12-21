import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../../app.js'
import { findOpeningTag, readElementText } from '../../test-support/read-html-tag.js'
import { readTaskRowsFromHtml } from '../../test-support/read-task-rows-from-html.js'
import { openTempTaskDatabase, seedTask } from '../../test-support/task-test-database.js'
import { listTasksOldestFirst } from './task-queries.js'

const AT_10_00 = Date.UTC(2026, 0, 1, 10, 0)

function expectErrorLine(body: string, message: string): void {
  const errorLine = findOpeningTag(body, 'p', 'id="task-title-error"')
  expect(errorLine).toContain('role="alert"')
  expect(errorLine).toContain('data-testid="add-task-error"')
  expect(readElementText(body, 'p', 'id="task-title-error"')).toBe(message)
}

function postTaskForm(database: DatabaseSync, fields: Record<string, string>) {
  return createApp(database).request('/tasks', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString(),
  })
}

function readTitleInputTag(body: string): string {
  const inputTag = findOpeningTag(body, 'input', 'id="task-title"')
  if (!inputTag) throw new Error(`No <input id="task-title"> in page: ${body}`)
  return inputTag
}

describe('POST /tasks with a refused title', () => {
  let database: DatabaseSync
  let removeTempDatabase: () => void

  beforeEach(() => {
    const tempDatabase = openTempTaskDatabase()
    database = tempDatabase.database
    removeTempDatabase = tempDatabase.removeTempDatabase
    createApp(database)
    seedTask(database, { title: 'Call Bob', done: false, createdAtMs: AT_10_00 })
  })

  afterEach(() => {
    if (database.isOpen) database.close()
    removeTempDatabase()
  })

  async function expectHomePageWithError(response: Response, message: string): Promise<string> {
    const body = await response.text()
    expect(response.status).toBe(400)
    expect(response.headers.get('content-type')).toContain('text/html')
    expect(body).toContain('data-testid="add-task-form"')
    expectErrorLine(body, message)
    expect(readTaskRowsFromHtml(body).map((row) => row.titleHtml.trim())).toEqual(['Call Bob'])
    expect(listTasksOldestFirst(database)).toHaveLength(1)
    return body
  }

  it('test_AC_2_spaces_only_title_answers_400_title_required', async () => {
    const body = await expectHomePageWithError(
      await postTaskForm(database, { title: '   ' }),
      'Title is required',
    )
    const inputTag = readTitleInputTag(body)
    expect(inputTag).toMatch(/\svalue=""/)
    expect(inputTag).toContain('aria-invalid="true"')
    expect(inputTag).toContain('aria-describedby="task-title-error"')
  })

  it('test_AC_2_missing_title_field_answers_400_title_required', async () => {
    await expectHomePageWithError(await postTaskForm(database, { other: 'x' }), 'Title is required')
  })

  it('test_AC_2_empty_title_answers_400_title_required', async () => {
    await expectHomePageWithError(await postTaskForm(database, { title: '' }), 'Title is required')
  })

  it('test_AC_3_201_chars_answers_400_too_long_and_keeps_draft', async () => {
    const tooLongTitle = 'a'.repeat(201)
    const body = await expectHomePageWithError(
      await postTaskForm(database, { title: tooLongTitle }),
      'Title must be 200 characters or fewer',
    )
    expect(body).not.toContain('Title is required')
    expect(readTitleInputTag(body)).toMatch(new RegExp(`\\svalue="${tooLongTitle}"`))
  })

  it('test_AC_3_too_long_draft_is_kept_untrimmed_and_escaped', async () => {
    const typedTitle = ` "<b>${'a'.repeat(201)} `
    const body = await expectHomePageWithError(
      await postTaskForm(database, { title: typedTitle }),
      'Title must be 200 characters or fewer',
    )
    expect(readTitleInputTag(body)).toMatch(
      new RegExp(`\\svalue=" &(quot|#34|#x22);&lt;b&gt;${'a'.repeat(201)} "`),
    )
    expect(body).not.toContain('"<b>')
  })
})
