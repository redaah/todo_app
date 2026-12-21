import type { DatabaseSync } from 'node:sqlite'

const CREATE_TASKS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
  created_at_ms INTEGER NOT NULL
)`

/** Creates the `tasks` table when it is missing; existing rows are kept. */
export function createTasksTableIfMissing(database: DatabaseSync): void {
  database.exec(CREATE_TASKS_TABLE_SQL)
}
