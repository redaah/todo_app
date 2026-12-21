// Flow "Keep tasks after a restart" (F4 AC-2), against the app started by ./init.sh.
// Browser plan: open /, add tasks A and B through the add form, tick B's checkbox, recreate
// the app container with `docker compose up -d --force-recreate --wait app`, reload /, then
// see A before B, A unchecked and B checked and disabled.
// Needs exclusive use of the dev app: it RESTARTS the shared container (workers: 1 in the
// config). `--wait` brings the app back healthy, so it is left running afterwards.
// Leaves A and B in data/todo-app.db: there is no delete feature yet. Titles are unique.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, expect, type Page } from '@playwright/test'

const REPO_ROOT = fileURLToPath(new URL('..', import.meta.url))
const DOCKER_TIMEOUT_MS = 120_000

function escapeForRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function findTaskRowByTitle(page: Page, title: string) {
  const exactTitle = new RegExp(`^\\s*${escapeForRegExp(title)}\\s*$`)
  return page
    .getByTestId('task-row')
    .filter({ has: page.getByTestId('task-title').filter({ hasText: exactTitle }) })
}

async function addTaskThroughForm(page: Page, title: string) {
  await page.getByLabel('Title', { exact: true }).fill(title)
  await page.getByRole('button', { name: 'Add' }).click()
  await expect(findTaskRowByTitle(page, title)).toHaveCount(1)
}

function runDockerCompose(composeArgs: string[]) {
  execFileSync('docker', ['compose', ...composeArgs], {
    cwd: REPO_ROOT,
    timeout: DOCKER_TIMEOUT_MS,
    stdio: 'pipe',
  })
}

/** Recreates the shared app; if that fails, tries once to bring it back up, then rethrows. */
function recreateAppContainer() {
  try {
    runDockerCompose(['up', '-d', '--force-recreate', '--wait', 'app'])
  } catch (recreateError) {
    try {
      runDockerCompose(['up', '-d', '--wait', 'app'])
    } catch {
      // Best effort only: the original error below is the one to report.
    }
    throw recreateError
  }
}

test('test_AC_2_tasks_and_done_state_survive_recreating_the_container', async ({ page }) => {
  test.setTimeout(300_000)
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const titleA = `Persist A ${stamp}`
  const titleB = `Persist B ${stamp}`
  await page.goto('/')
  // Fail fast (not after the 300 s test timeout) when the add form is missing.
  await expect(page.getByLabel('Title', { exact: true })).toBeVisible({ timeout: 10_000 })
  await addTaskThroughForm(page, titleA)
  await addTaskThroughForm(page, titleB)
  await findTaskRowByTitle(page, titleB).getByRole('checkbox').click()
  await expect(findTaskRowByTitle(page, titleB).getByRole('checkbox')).toBeDisabled()

  recreateAppContainer()
  await page.reload()

  expect(existsSync(join(REPO_ROOT, 'data', 'todo-app.db'))).toBe(true)
  const rowA = findTaskRowByTitle(page, titleA)
  const rowB = findTaskRowByTitle(page, titleB)
  await expect(rowA).toHaveCount(1)
  await expect(rowB).toHaveCount(1)
  const allTitles = (await page.getByTestId('task-title').allTextContents()).map((t) => t.trim())
  expect(allTitles.indexOf(titleA)).toBeLessThan(allTitles.indexOf(titleB))
  await expect(page.getByRole('checkbox', { name: titleA, exact: true })).not.toBeChecked()
  await expect(rowA.getByRole('checkbox')).toBeEnabled()
  await expect(page.getByRole('checkbox', { name: titleB, exact: true })).toBeChecked()
  await expect(rowB.getByRole('checkbox')).toBeDisabled()
})
