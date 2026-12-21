# Architecture Specification

This repo is built for **AI-native development**: agents must be able to find,
understand and change code without loading the whole repo. The main rule is a clear
split between **services** and **components**.

## 1. Services (Shared Logic)

Reusable, cross-cutting code that several components use.

**Examples**
- database access helpers (connection, queries, migrations)
- configuration loading
- file / JSON utilities
- formatting, validation, parsing
- clients for outside APIs

**Constraints**
- No business rules in services.
- Services expose small, composable functions.
- Each service gets its own folder with a `Claude.md` documenting:
  purpose, public surface (exports), dependencies, conventions.

## 2. Components (Business Logic)

Feature modules that hold the product's domain rules, one per domain concern
(name them after glossary terms, e.g. `components/todo-items/`).

**Constraints**
- One component = one domain responsibility.
- Co-locate tests and docs with the component.
- Components depend on services, never the other way round.
- Components do not reach into each other's internals; share through services.

## 3. Dependency Direction

```text
entry point (routes, CLI) → components → services → outside world (db, APIs)
```

Arrows point from caller to callee. A reverse arrow is a bug.

## 4. Stack Notes

Stack: TypeScript on Node `>=22.13 <23` (`package.json` `engines`; Docker uses
`node:22-slim`), Hono with `@hono/node-server`, SQLite via `node:sqlite`.

- **Entry / routes:** `src/app.ts` builds the Hono app and mounts one routes file per
  component (e.g. `components/tasks/task-routes.ts`); `src/index.ts` starts the server.
- **Pages:** server-rendered HTML strings returned by the routes; plain `<form>` posts,
  no client-side framework.
- **Domain logic:** plain functions and TypeScript types inside each component.
- **Data access:** plain SQL through `node:sqlite` (`DatabaseSync`, prepared
  statements). `src/services/database/` opens the one connection; each component owns
  the SQL for its own tables (e.g. `components/tasks/task-queries.ts`). `createApp`
  takes the connection as a parameter; there is no global connection. No ORM or query
  builder. The database file path comes from `DATABASE_URL`. `createApp` creates missing
  tables at start (`CREATE TABLE IF NOT EXISTS`); there is no migration tool yet.
  Why: `.claude/adrs/ADR-001-database-connection-and-component-sql.md`.
- **Startup:** `openDatabaseConnection` fails at once on a bad path or a file that is not
  SQLite; `src/index.ts` prints the reason to stderr and exits 1 without serving
  (`.claude/adrs/ADR-003-fail-loud-when-database-cannot-open.md`).
- **Form input:** the server is the only judge of posted data. Routes cap form bodies
  with Hono's `bodyLimit` (413 above the cap) and validate fields once at the route
  (`.claude/adrs/ADR-002-server-validates-form-input.md`).
- **HTML:** `src/services/html/` escapes user text and wraps pages in the shared shell.
- **SQLite on Docker:** do not turn on WAL journal mode (`PRAGMA journal_mode=WAL`):
  the database file sits on a Docker bind mount, where WAL can corrupt it. Keep the
  default journal mode.

## 5. AI-Native Design Rules

- Small files (100–150 lines max, including docs).
- Descriptive naming (context in the name, see `naming-conventions.md`).
- Context-first documentation (short, structured, machine-readable).
- Split code on function / class / module boundaries.
- Navigation via folder `Claude.md` files, `glossary.md` and `e2e-flows.md`.
- "Small-to-big" reading: agents load summaries first, full files only if needed.

## 6. Required Documentation

Every folder (except `.claude/agents/`, and `.claude/` itself, which its `CLAUDE.md`
covers) MUST contain a `Claude.md` describing:
- its purpose
- its subfolders and important files
- dependencies and interactions
- local conventions and notes for agents
