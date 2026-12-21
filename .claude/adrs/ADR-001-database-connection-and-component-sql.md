# ADR-001: One database connection passed in; each component owns its SQL

Status: Accepted (sprint-001, F1)

## Context

The app needs one SQLite database. Tests must run against their own temp file or
`:memory:` and must never touch the real file `data/todo-app.db`. Before sprint-001,
`architecture.md` said SQL lives in `src/services/database/`, while
`src/components/Claude.md` said each component owns its SQL. F1 had to pick one.

## Decision

- `src/services/database/` only opens the connection (`openDatabaseConnection`).
- `createApp(database)` takes that open `DatabaseSync` as a parameter. `src/index.ts` opens
  it from `DATABASE_URL`; tests open their own. There is no global connection.
- Each component owns the tables and SQL for its domain term. The `tasks` table and its
  queries live in `src/components/tasks/` (`task-table-schema.ts`, `task-queries.ts`).
- `createApp` creates missing tables at start with `CREATE TABLE IF NOT EXISTS`.
  There is no migration tool.
- Queries prepare their statement on every call, so a missing table throws inside the
  route's error handling.

## Consequences

- Tests build a full app on a throwaway database in one line, with no server or port.
- A new component adds its own `*-table-schema.ts` and calls it from `createApp`.
- Changing an existing column needs a migration step that does not exist yet.
  `CREATE TABLE IF NOT EXISTS` never alters a table that is already there.
- `architecture.md` was updated to match (component-owned SQL).

Source: `roadmap/designs/F1-code-design.md`.
