# ADR-003: Fail loudly at startup when the database cannot open

Status: Accepted (sprint-001, F4; file-header check added by /deploy)

## Context

Tasks must survive a restart, so the app must never run without its database file.
Before F4, a bad `DATABASE_URL` (for example a path under a regular file) made
`mkdirSync` throw a raw `EEXIST`/`ENOTDIR` error with a stack, and the useful message
never appeared. SQLite also reads the file header lazily: a file that is not a SQLite
database opened fine and only failed on the first request.

## Decision

- `openDatabaseConnection(databaseUrl)` creates the parent folder (unless `:memory:`),
  opens the file, then runs `PRAGMA schema_version` to force the header read.
- Any failure is rethrown as `Cannot open database at <databaseUrl>`, with the original
  error as `cause`. There is one function; the old `ensureDatabaseFolderExists` in
  `config.ts` was removed.
- `src/index.ts` wraps only the database open. On failure it prints the message and the
  cause's message to stderr (no stack), sets `process.exitCode = 1` and returns before
  serving. It does not call `process.exit(1)`, which can cut off stderr.
- Keep SQLite's default journal mode. WAL can corrupt a file on a Docker bind mount.

## Consequences

- A wrong path or a wrong file stops the app at once, with a message that names the path.
- Config errors keep their own messages; only the database open is wrapped.
- `src/startup-database-failure.test.ts` spawns the real server to check exit code and
  stderr.

Source: `roadmap/designs/F4-code-design.md`, `src/services/database/database-connection.ts`.
