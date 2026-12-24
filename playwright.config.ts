import { defineConfig, devices } from '@playwright/test'

// Same host port as init.sh: APP_PORT, default 5173. The app must already be running.
const appPort = process.env.APP_PORT ?? '5173'

export default defineConfig({
  testDir: 'tests',
  use: { baseURL: `http://localhost:${appPort}` },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
