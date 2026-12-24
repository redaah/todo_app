export type AppEnv = 'development' | 'test' | 'production'

export interface AppConfig {
  appEnv: AppEnv
  appPort: number
}

const APP_ENVS: readonly AppEnv[] = ['development', 'test', 'production']
const DEFAULT_APP_PORT = 5173

/**
 * Reads APP_ENV and APP_PORT (used by vite.config.ts for the dev server).
 * Missing values fall back to development / 5173; invalid values throw at once.
 */
export function loadAppConfig(rawEnv: Record<string, string | undefined>): AppConfig {
  const appEnv = rawEnv.APP_ENV ?? 'development'
  if (!APP_ENVS.includes(appEnv as AppEnv)) {
    throw new Error(`APP_ENV must be one of ${APP_ENVS.join(', ')}; got "${appEnv}"`)
  }
  const appPort = rawEnv.APP_PORT === undefined ? DEFAULT_APP_PORT : Number(rawEnv.APP_PORT)
  if (!Number.isInteger(appPort) || appPort < 1 || appPort > 65535) {
    throw new Error(`APP_PORT must be a whole number from 1 to 65535; got "${rawEnv.APP_PORT}"`)
  }
  return { appEnv: appEnv as AppEnv, appPort }
}
