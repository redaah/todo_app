import { describe, expect, it } from 'vitest'
import { loadAppConfig } from './config'

describe('loadAppConfig', () => {
  it('reads APP_ENV and APP_PORT', () => {
    expect(loadAppConfig({ APP_ENV: 'test', APP_PORT: '6000' })).toEqual({
      appEnv: 'test',
      appPort: 6000,
    })
  })

  it('falls back to development on port 5173 when nothing is set', () => {
    expect(loadAppConfig({})).toEqual({ appEnv: 'development', appPort: 5173 })
  })

  it('refuses an unknown APP_ENV', () => {
    expect(() => loadAppConfig({ APP_ENV: 'staging' })).toThrow(/APP_ENV must be one of/)
  })

  it('refuses an APP_PORT that is not a whole number', () => {
    expect(() => loadAppConfig({ APP_PORT: 'abc' })).toThrow(/APP_PORT must be a whole number/)
  })
})
