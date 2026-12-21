// Flow "Complete a task" (F3 AC-1), against the app started by ./init.sh.
// Browser plan: open /, add tasks A and B through the add form, tick A's checkbox,
// wait for A's checkbox to be disabled, reload, then see A struck through, checked and
// disabled while B stays plain, unchecked and enabled.
// Rows are found by their unique title, never by position or count, so leftover rows
// from earlier runs do not matter. Leaves A and B behind: there is no delete feature yet.
import { test, expect, type Page } from '@playwright/test'

function findTaskRowByTitle(page: Page, title: string) {
  return page
    .getByTestId('task-row')
    .filter({ has: page.getByTestId('task-title').getByText(title, { exact: true }) })
}

async function addTaskThroughForm(page: Page, title: string) {
  await page.getByLabel('Title', { exact: true }).fill(title)
  await page.getByRole('button', { name: 'Add' }).click()
  await expect(findTaskRowByTitle(page, title)).toHaveCount(1)
}

test('test_AC_1_ticking_a_task_strikes_it_through_and_leaves_others_open', async ({
  page,
  baseURL,
}) => {
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const titleA = `Complete A ${stamp}`
  const titleB = `Complete B ${stamp}`
  await page.goto('/')
  await addTaskThroughForm(page, titleA)
  await addTaskThroughForm(page, titleB)
  const rowA = findTaskRowByTitle(page, titleA)
  const rowB = findTaskRowByTitle(page, titleB)
  await expect(rowA.getByRole('checkbox')).toBeEnabled()

  await rowA.getByRole('checkbox').click()
  await expect(rowA.getByRole('checkbox')).toBeDisabled()
  await expect(page).toHaveURL(new URL('/', baseURL).href)
  await expect(rowA.getByTestId('task-title')).toHaveCSS('text-decoration-line', 'line-through')
  await page.reload()

  await expect(page).toHaveURL(new URL('/', baseURL).href)
  await expect(rowA.getByTestId('task-title')).toHaveCSS('text-decoration-line', 'line-through')
  await expect(page.getByRole('checkbox', { name: titleA, exact: true })).toBeChecked()
  await expect(rowA.getByRole('checkbox')).toBeDisabled()
  await expect(rowB.getByTestId('task-title')).toHaveCSS('text-decoration-line', 'none')
  await expect(page.getByRole('checkbox', { name: titleB, exact: true })).not.toBeChecked()
  await expect(rowB.getByRole('checkbox')).toBeEnabled()
})
