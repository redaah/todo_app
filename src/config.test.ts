import { describe, expect, it } from 'vitest'
import { loadConfig } from './config.js'

const VALID_ENV = { APP_ENV: 'development', APP_PORT: '3000', DATABASE_URL: ':memory:' }

describe('loadConfig', () => {
  it('returns a typed config from valid variables', () => {
    expect(loadConfig(VALID_ENV)).toEqual({
      appEnv: 'development',
      appPort: 3000,
      databaseUrl: ':memory:',
    })
  })

  it('fails fast when DATABASE_URL is missing', () => {
    expect(() => loadConfig({ ...VALID_ENV, DATABASE_URL: '' })).toThrow(/DATABASE_URL/)
  })

  it('refuses a port that is not a number', () => {
    expect(() => loadConfig({ ...VALID_ENV, APP_PORT: 'abc' })).toThrow(/APP_PORT/)
  })
})
