import { test, expect } from '@playwright/test'

test('health endpoint answers ok on the running app', async ({ request }) => {
  const response = await request.get('/health.json')
  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual({ status: 'ok' })
})
