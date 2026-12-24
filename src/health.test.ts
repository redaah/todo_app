// @vitest-environment node
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// No server: the health check is the static file Vite serves at /health.json.
const HEALTH_FILE_PATH = fileURLToPath(new URL('../public/health.json', import.meta.url))

describe('health check file', () => {
  it('answers {"status":"ok"}', () => {
    const healthBody: unknown = JSON.parse(readFileSync(HEALTH_FILE_PATH, 'utf8'))

    expect(healthBody).toEqual({ status: 'ok' })
  })
})
