export type AppEnv = 'development' | 'test' | 'production'

export interface AppConfig {
  appEnv: AppEnv
  appPort: number
  databaseUrl: string
}

const APP_ENVS: readonly AppEnv[] = ['development', 'test', 'production']

function readRequiredEnv(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name]?.trim()
  if (!value) {
    throw new Error(`Missing environment variable ${name} (see .env.example)`)
  }
  return value
}

function parseAppEnv(rawAppEnv: string): AppEnv {
  const match = APP_ENVS.find((appEnv) => appEnv === rawAppEnv)
  if (!match) {
    throw new Error(`APP_ENV must be one of ${APP_ENVS.join(', ')}; got "${rawAppEnv}"`)
  }
  return match
}

function parseAppPort(rawAppPort: string): number {
  const appPort = Number(rawAppPort)
  if (!Number.isInteger(appPort) || appPort < 1 || appPort > 65535) {
    throw new Error(`APP_PORT must be a port number 1-65535; got "${rawAppPort}"`)
  }
  return appPort
}

/** Reads and validates the environment; fails fast with a clear message. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    appEnv: parseAppEnv(readRequiredEnv(env, 'APP_ENV')),
    appPort: parseAppPort(readRequiredEnv(env, 'APP_PORT')),
    databaseUrl: readRequiredEnv(env, 'DATABASE_URL'),
  }
}
