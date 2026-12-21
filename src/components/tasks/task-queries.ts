import type { DatabaseSync } from 'node:sqlite'
import type { Task } from './task-types.js'

type TaskRow = Record<string, unknown>

function readNumberColumn(row: TaskRow, column: string): number {
  const value = row[column]
  if (typeof value !== 'number') {
    throw new Error(`tasks.${column} must be a number; got ${typeof value}`)
  }
  return value
}

function mapRowToTask(row: TaskRow): Task {
  const title = row.title
  if (typeof title !== 'string') {
    throw new Error(`tasks.title must be text; got ${typeof title}`)
  }
  return {
    id: readNumberColumn(row, 'id'),
    title,
    done: readNumberColumn(row, 'done') === 1,
    createdAtMs: readNumberColumn(row, 'created_at_ms'),
  }
}

/**
 * Lists every task oldest first by created time; equal times go lower id first.
 * Prepares the statement on each call so a missing table throws here.
 */
export function listTasksOldestFirst(database: DatabaseSync): Task[] {
  const rows = database
    .prepare('SELECT id, title, done, created_at_ms FROM tasks ORDER BY created_at_ms, id')
    .all()
  return rows.map(mapRowToTask)
}

/**
 * Saves one new open task and returns it.
 * Precondition: `title` is already trimmed and validated (1-200 code points).
 * Postcondition: exactly one new row, `done` false, `createdAtMs` as given.
 */
export function insertTask(database: DatabaseSync, title: string, createdAtMs: number): Task {
  const row = database
    .prepare(
      'INSERT INTO tasks (title, done, created_at_ms) VALUES (?, 0, ?) RETURNING id, title, done, created_at_ms',
    )
    .get(title, createdAtMs)
  if (row === undefined) {
    throw new Error('INSERT INTO tasks returned no row')
  }
  return mapRowToTask(row)
}

/** Returns the task with this id, or undefined when no row has it. */
export function findTaskById(database: DatabaseSync, taskId: number): Task | undefined {
  const row = database
    .prepare('SELECT id, title, done, created_at_ms FROM tasks WHERE id = ?')
    .get(taskId)
  return row === undefined ? undefined : mapRowToTask(row)
}

/**
 * Marks one task done. Idempotent: a done task stays done; nothing sets `done` back to 0.
 * Touches no other row and no other column.
 */
export function markTaskDone(database: DatabaseSync, taskId: number): void {
  database.prepare('UPDATE tasks SET done = 1 WHERE id = ?').run(taskId)
}
