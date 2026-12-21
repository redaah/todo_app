import type { DatabaseSync } from 'node:sqlite'
import { serve } from '@hono/node-server'
import { createApp } from './app.js'
import { loadConfig } from './config.js'
import { openDatabaseConnection } from './services/database/index.js'

/** Opens the database, or reports why it cannot (message and cause, no stack) and returns null. */
function openDatabaseOrReportFailure(databaseUrl: string): DatabaseSync | null {
  try {
    return openDatabaseConnection(databaseUrl)
  } catch (error) {
    const openError = error as Error
    const causeMessage = openError.cause instanceof Error ? openError.cause.message : undefined
    console.error(causeMessage ? `${openError.message}: ${causeMessage}` : openError.message)
    return null
  }
}

function startServer(): void {
  const config = loadConfig()
  const database = openDatabaseOrReportFailure(config.databaseUrl)
  if (!database) {
    process.exitCode = 1
    return
  }
  const app = createApp(database)
  serve({ fetch: app.fetch, port: config.appPort, hostname: '0.0.0.0' }, (info) => {
    console.log(`Todo App listening on http://0.0.0.0:${info.port} (${config.appEnv})`)
  })
}

startServer()
