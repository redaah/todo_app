import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  // Specs share the one running dev app and its database file: run them one at a time.
  workers: 1,
  use: { baseURL: 'http://localhost:3000' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
