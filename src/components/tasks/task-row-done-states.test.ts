import type { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from '../../app.js'
import { findOpeningTag, hasAttribute } from '../../test-support/read-html-tag.js'
import { readTaskRowsFromHtml } from '../../test-support/read-task-rows-from-html.js'
import { openTempTaskDatabase, seedTask } from '../../test-support/task-test-database.js'

const AT_10_00 = Date.UTC(2026, 0, 1, 10, 0)
const AT_10_05 = Date.UTC(2026, 0, 1, 10, 5)

describe('GET / with one done and one open task', () => {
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

  async function readDoneAndOpenRows() {
    const app = createApp(database)
    const doneId = seedTask(database, { title: 'Buy milk', done: true, createdAtMs: AT_10_00 })
    const openId = seedTask(database, { title: 'Call Bob', done: false, createdAtMs: AT_10_05 })
    const response = await app.request('/')
    const [doneRow, openRow] = readTaskRowsFromHtml(await response.text())
    expect(response.status).toBe(200)
    if (!doneRow || !openRow) throw new Error('Expected two task rows on the page')
    return { doneId, openId, doneRow, openRow }
  }

  it('test_AC_6_done_checkbox_is_checked_and_disabled_open_has_neither', async () => {
    const { doneRow, openRow } = await readDoneAndOpenRows()

    expect(doneRow.titleHtml.trim()).toBe('Buy milk')
    expect(doneRow.checkboxChecked).toBe(true)
    expect(doneRow.checkboxDisabled).toBe(true)
    expect(openRow.titleHtml.trim()).toBe('Call Bob')
    expect(openRow.checkboxChecked).toBe(false)
    expect(openRow.checkboxDisabled).toBe(false)
  })

  it('test_AC_6_open_row_checkbox_submits_a_post_form_to_its_done_route', async () => {
    const { openId, openRow } = await readDoneAndOpenRows()
    const form = findOpeningTag(openRow.rowHtml, 'form', `action="/tasks/${openId}/done"`)
    const checkbox = findOpeningTag(openRow.rowHtml, 'input', 'type="checkbox"')
    const formStart = openRow.rowHtml.indexOf(form)
    const formEnd = openRow.rowHtml.indexOf('</form>', formStart)
    const checkboxAt = openRow.rowHtml.indexOf(checkbox)

    expect(form).not.toBe('')
    expect(form).toMatch(/\smethod="post"/i)
    expect(checkbox).not.toBe('')
    expect(checkboxAt).toBeGreaterThan(formStart)
    expect(formEnd).toBeGreaterThan(checkboxAt)
    expect(checkbox).toContain('onchange="this.form.submit()"')
    expect(checkbox).toContain(`aria-labelledby="task-title-${openId}"`)
    expect(openRow.rowHtml).toContain(`id="task-title-${openId}"`)
  })

  it('test_AC_6_done_row_has_no_form_and_a_struck_title', async () => {
    const { doneId, doneRow, openRow } = await readDoneAndOpenRows()
    const doneTitle = findOpeningTag(doneRow.rowHtml, 'span', 'data-testid="task-title"')
    const openTitle = findOpeningTag(openRow.rowHtml, 'span', 'data-testid="task-title"')
    const doneCheckbox = findOpeningTag(doneRow.rowHtml, 'input', 'type="checkbox"')

    expect(doneRow.rowHtml).not.toContain('<form')
    expect(hasAttribute(doneCheckbox, 'onchange')).toBe(false)
    expect(doneCheckbox).toContain(`aria-labelledby="task-title-${doneId}"`)
    expect(doneTitle).toMatch(/\sclass="[^"]*\btask-title--done\b/)
    expect(openTitle).not.toContain('task-title--done')
  })
})
