# src/services/database/

The one place that opens the SQLite database.

## Files
- `index.ts` — public API: `openDatabaseConnection`
- `database-connection.ts` — `openDatabaseConnection(databaseUrl)` creates the parent folder
  (unless `:memory:`), opens a `DatabaseSync`, then runs `PRAGMA schema_version`. SQLite
  reads the file header lazily, so this query makes a file that is not a SQLite database
  fail here, not on the first request. Any failure is thrown as
  `Cannot open database at <databaseUrl>` with the original error as `cause`
- `database-connection.test.ts` — vitest tests for the folder creation and the named error

## Dependencies
- `node:sqlite` (built into Node; `package.json` asks for `>=22.13 <23`); no ORM, plain SQL only

## Conventions
- The file path comes from `DATABASE_URL` (via `loadConfig()`); tests may pass `:memory:`
- Keep the default journal mode: never turn on WAL (the file sits on a Docker bind mount)
- Use prepared statements with parameters; never build SQL from user text
- Tables and their SQL live in the component that owns them (`src/components/tasks/`),
  not here. Why: `.claude/adrs/ADR-001-database-connection-and-component-sql.md`
