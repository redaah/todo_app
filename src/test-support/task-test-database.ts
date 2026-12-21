import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { DatabaseSync } from 'node:sqlite'
import { openDatabaseConnection } from '../services/database/index.js'

export interface TempTaskDatabasePath {
  databaseUrl: string
  removeTempDatabase: () => void
}

export interface TempTaskDatabase extends TempTaskDatabasePath {
  database: DatabaseSync
}

export interface SeedTaskInput {
  title: string
  done: boolean
  createdAtMs: number
  id?: number
}

/** Makes a fresh temp folder and returns a database path inside it. The file is NOT created. */
export function createTempTaskDatabasePath(): TempTaskDatabasePath {
  const folder = mkdtempSync(join(tmpdir(), 'todo-app-test-'))
  return {
    databaseUrl: join(folder, 'todo.db'),
    removeTempDatabase: () => rmSync(folder, { recursive: true, force: true }),
  }
}

/** Opens a connection to a fresh temp database file (the file exists afterwards). */
export function openTempTaskDatabase(): TempTaskDatabase {
  const tempPath = createTempTaskDatabasePath()
  try {
    return { ...tempPath, database: openDatabaseConnection(tempPath.databaseUrl) }
  } catch (error) {
    tempPath.removeTempDatabase()
    throw error
  }
}

/**
 * Inserts one task row straight into the `tasks` table and returns its id.
 * Precondition: the table exists (call after `createApp` or `createTasksTableIfMissing`).
 */
export function seedTask(database: DatabaseSync, task: SeedTaskInput): number {
  const doneFlag = task.done ? 1 : 0
  const result =
    task.id === undefined
      ? database
          .prepare('INSERT INTO tasks (title, done, created_at_ms) VALUES (?, ?, ?)')
          .run(task.title, doneFlag, task.createdAtMs)
      : database
          .prepare('INSERT INTO tasks (id, title, done, created_at_ms) VALUES (?, ?, ?, ?)')
          .run(task.id, task.title, doneFlag, task.createdAtMs)
  return Number(result.lastInsertRowid)
}
