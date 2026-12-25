import { test, expect } from '@playwright/test'

test('test_AC_4_health_endpoint_answers_ok_on_the_running_app', async ({ request }) => {
  const response = await request.get('/health.json')
  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual({ status: 'ok' })
})

// The folder note must not be served. No status check: Vite may fall back to index.html.
test('test_AC_4_the_public_folder_note_is_not_served', async ({ request }) => {
  const response = await request.get('/Claude.md')
  // The old note's first line was exactly "# public/".
  expect((await response.text()).split('\n')).not.toContain('# public/')
  expect(response.headers()['content-type'] ?? '').not.toContain('text/markdown')
})
