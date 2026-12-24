// The browser build runs the same app on sql.js instead of node:sqlite.
// These checks drive the real routes through the wrapper, as the service worker does.
import initSqlJs, { type SqlJsStatic } from 'sql.js'
import { beforeAll, describe, expect, it } from 'vitest'
import { createApp } from '../app.js'
import { readTaskRowsFromHtml } from '../test-support/read-task-rows-from-html.js'
import { wrapBrowserSqliteDatabase } from './browser-sqlite-database.js'

let sqlite: SqlJsStatic

beforeAll(async () => {
  sqlite = await initSqlJs()
})

function postNewTask(app: ReturnType<typeof createApp>, title: string) {
  return app.request('/tasks', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ title }).toString(),
  })
}

async function readTitles(app: ReturnType<typeof createApp>) {
  const rows = readTaskRowsFromHtml(await (await app.request('/')).text())
  return rows.map((row) => [row.titleHtml.trim(), row.checkboxChecked])
}

describe('the app on SQLite for browsers', () => {
  it('starts with an empty list', async () => {
    const app = createApp(wrapBrowserSqliteDatabase(new sqlite.Database()))
    const response = await app.request('/')
    expect(response.status).toBe(200)
    expect(await response.text()).toContain('No tasks yet')
  })

  it('adds tasks oldest first and marks one done', async () => {
    const app = createApp(wrapBrowserSqliteDatabase(new sqlite.Database()))
    expect((await postNewTask(app, 'First')).status).toBe(303)
    expect((await postNewTask(app, 'Second')).status).toBe(303)
    expect((await app.request('/tasks/1/done', { method: 'POST' })).status).toBe(303)
    expect(await readTitles(app)).toEqual([
      ['First', true],
      ['Second', false],
    ])
  })

  it('refuses a blank title and an unknown task, as on the server', async () => {
    const app = createApp(wrapBrowserSqliteDatabase(new sqlite.Database()))
    expect((await postNewTask(app, '   ')).status).toBe(400)
    expect((await app.request('/tasks/99/done', { method: 'POST' })).status).toBe(404)
    expect(await readTitles(app)).toEqual([])
  })

  it('keeps tasks when the saved file is opened again', async () => {
    const firstDatabase = new sqlite.Database()
    await postNewTask(createApp(wrapBrowserSqliteDatabase(firstDatabase)), 'Kept')
    const reopened = new sqlite.Database(firstDatabase.export())
    expect(await readTitles(createApp(wrapBrowserSqliteDatabase(reopened)))).toEqual([
      ['Kept', false],
    ])
  })
})
