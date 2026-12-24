import { test, expect } from '@playwright/test'

// Seed for the Playwright test agents: opens the app's start page on the running app.
test.describe('Lanes app', () => {
  test('seed', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: 'Lanes' })).toBeVisible()
  })
})
