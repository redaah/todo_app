# src/

Application code for Todo App (TypeScript, Hono on Node `>=22.13 <23`, see `package.json`).

## Files
- `index.ts` — starts the server: loads config, opens the one database connection,
  passes it to `createApp`, serves on `APP_PORT` at `0.0.0.0`; if the database cannot be
  opened it prints the reason to stderr and exits with code 1 without serving
- `app.ts` — `createApp(database)` creates the `tasks` table if missing and mounts the
  routes (`GET /health`, task routes); tests call it in-process with their own connection
- `config.ts` — `loadConfig()` reads and validates `APP_ENV`, `APP_PORT`, `DATABASE_URL`
- `health.test.ts`, `config.test.ts`, `startup-database-failure.test.ts` — vitest
  integration / unit tests

## Folders
- `services/` — shared logic (database connection, HTML page shell and escaping)
- `components/` — domain features, one folder per glossary term (`tasks/`)
- `test-support/` — helpers for tests only (temp databases, HTML readers); not built

## Conventions
- Dependency direction: `app.ts` → `components/` → `services/`
- No global database connection: `createApp` takes it as a parameter
- Imports use `.js` extensions (`module: NodeNext`)
- Files kebab-case; tests `<name>.test.ts` next to the code
