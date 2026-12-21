import type { DatabaseSync } from 'node:sqlite'
import { Hono } from 'hono'
import { createTaskRoutes, createTasksTableIfMissing } from './components/tasks/index.js'

/**
 * Builds the Hono app on an open database connection. Creates the `tasks` table if
 * it is missing, then mounts the routes. Starting the server lives in `index.ts`.
 */
export function createApp(database: DatabaseSync): Hono {
  createTasksTableIfMissing(database)
  const app = new Hono()
  app.get('/health', (c) => c.json({ status: 'ok' }))
  app.route('/', createTaskRoutes(database))
  return app
}
