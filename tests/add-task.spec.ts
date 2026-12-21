// Flow "Add a task" (F2 AC-1), against the app started by ./init.sh.
// Needs exclusive use of the dev app: it checks the LAST task row, so other specs that add
// rows or restart the container must not run at the same time (workers: 1 in the config).
// Leaves its new row behind in data/todo-app.db: there is no delete feature yet.
// The title is unique per run, so leftover rows from earlier runs do not matter.
import { test, expect, type Response } from '@playwright/test'

function isRequestTo(method: string, pathname: string) {
  return (response: Response) =>
    response.request().method() === method && new URL(response.url()).pathname === pathname
}

test('test_AC_1_add_task_form_appends_open_task_to_list', async ({ page, baseURL }) => {
  const uniqueTitle = `Buy milk ${Date.now()}`
  await page.goto('/')

  await page.getByLabel('Title', { exact: true }).fill(uniqueTitle)
  // Both waiters start before the click, so they only see the POST and the GET / after it.
  const [postResponse, homeResponse] = await Promise.all([
    page.waitForResponse(isRequestTo('POST', '/tasks')),
    page.waitForResponse(isRequestTo('GET', '/')),
    page.getByRole('button', { name: 'Add' }).click(),
  ])

  expect(postResponse.status()).toBe(303)
  expect(homeResponse.status()).toBe(200)
  const lastRow = page.getByTestId('task-row').last()
  await expect(lastRow).toContainText(uniqueTitle)
  expect(page.url()).toBe(new URL('/', baseURL).href)
  await expect(lastRow.getByRole('checkbox')).not.toBeChecked()
  await expect(page.getByTestId('add-task-error')).toHaveCount(0)
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue('')
})
