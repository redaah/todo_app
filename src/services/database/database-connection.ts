import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const IN_MEMORY_DATABASE_URL = ':memory:'

/**
 * Opens the SQLite file at `databaseUrl` (or `:memory:`), creating its parent folder first.
 * Any failure is rethrown as `Cannot open database at <databaseUrl>` with the original as `cause`.
 * Keeps the default journal mode: WAL breaks on Docker bind mounts.
 */
export function openDatabaseConnection(databaseUrl: string): DatabaseSync {
  try {
    if (databaseUrl !== IN_MEMORY_DATABASE_URL) {
      mkdirSync(dirname(databaseUrl), { recursive: true })
    }
    const database = new DatabaseSync(databaseUrl)
    // SQLite reads the file header lazily: touch it now so "not a database" fails here.
    database.prepare('PRAGMA schema_version').get()
    return database
  } catch (cause) {
    throw new Error(`Cannot open database at ${databaseUrl}`, { cause })
  }
}
