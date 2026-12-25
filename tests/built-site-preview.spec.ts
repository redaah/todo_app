import { expect, test } from '@playwright/test'
import { startBuiltSitePreview, type BuiltSitePreview } from './start-built-site-preview'

// Serves the production build (not the Docker dev app) on its own free port.
// Build plus preview start can take far longer than the 30 s default. Calling test.setTimeout
// inside beforeAll sets that hook's own timeout (Playwright's documented way for hooks).
const BUILD_AND_START_TIMEOUT_MS = 150_000

let preview: BuiltSitePreview | undefined

test.beforeAll(async () => {
  test.setTimeout(BUILD_AND_START_TIMEOUT_MS)
  preview = await startBuiltSitePreview()
})

test.afterAll(() => {
  preview?.stop()
})

test('test_AC_4_built_site_shows_lanes_heading_with_no_console_errors', async ({ page }) => {
  const consoleErrors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => consoleErrors.push(error.message))

  if (!preview) throw new Error('built-site preview did not start')
  await page.goto(preview.url)

  await expect(page.getByRole('heading', { name: 'Lanes', exact: true })).toBeVisible()
  expect(consoleErrors).toEqual([])
})
