import type { DatabaseSync } from 'node:sqlite'
import type { Database, SqlValue } from 'sql.js'

type Row = Record<string, SqlValue>

/** Runs one statement with its parameters and returns every row it yields. */
function readAllRows(database: Database, sql: string, params: SqlValue[]): Row[] {
  const statement = database.prepare(sql)
  try {
    statement.bind(params)
    const rows: Row[] = []
    while (statement.step()) rows.push(statement.getAsObject())
    return rows
  } finally {
    statement.free()
  }
}

/**
 * Gives a sql.js database (SQLite compiled for browsers) the parts of node:sqlite's
 * `DatabaseSync` that the app uses: `exec`, and `prepare(sql)` with `all`, `get` and `run`.
 * So the app's own routes and queries run unchanged in the browser.
 */
export function wrapBrowserSqliteDatabase(database: Database): DatabaseSync {
  const browserDatabase = {
    exec: (sql: string) => {
      database.exec(sql)
    },
    prepare: (sql: string) => ({
      all: (...params: SqlValue[]) => readAllRows(database, sql, params),
      get: (...params: SqlValue[]) => readAllRows(database, sql, params)[0],
      run: (...params: SqlValue[]) => {
        readAllRows(database, sql, params)
        return { changes: database.getRowsModified() }
      },
    }),
  }
  // The app only calls the members above; the rest of DatabaseSync is never used.
  return browserDatabase as unknown as DatabaseSync
}
