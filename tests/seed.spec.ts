import { test, expect } from '@playwright/test'

test.describe('Test group', () => {
  test('seed', async ({ page }) => {
    const response = await page.goto('/health')
    expect(response?.status()).toBe(200)
  })
})
