# F4 — Keep tasks after a restart: code design

Small item, written by sprint-plan itself (2 source files). No screen change, so no screen spec.
Builds on F1 (`createApp(database)`, task table), F2 (`POST /tasks`) and F3 (`POST /tasks/:id/done`).

## What already works
Tasks already live in the SQLite file named by `DATABASE_URL`; Docker Compose bind-mounts the
repo (`.:/app`), so `/app/data/todo-app.db` is the host file `data/todo-app.db`. AC-1 and AC-2
mostly prove F1–F3 store data in that file and nothing in memory. The new code is the loud
startup failure (AC-3).

## Why AC-3 needs code
Today `startServer` calls `ensureDatabaseFolderExists` (mkdir of the parent) and then
`openDatabaseConnection`. With `DATABASE_URL=<regular file>/todo.db`, `mkdirSync` throws a raw
`EEXIST`/`ENOTDIR` error and Node prints a stack — the required message never appears.

## File operations
Modify:
- `src/services/database/database-connection.ts` — `openDatabaseConnection(databaseUrl)` itself
  now creates the parent folder (unless `:memory:`) and opens the file; any error is rethrown as
  `new Error(\`Cannot open database at ${databaseUrl}\`, { cause })`. No second function
  (critique: one function, every caller wants this).
- `src/config.ts` — delete `ensureDatabaseFolderExists` (moved into `openDatabaseConnection`; no shim;
  `src/config.test.ts` does not test it).
- `src/index.ts` — `startServer` drops the `ensureDatabaseFolderExists` call. Only the database open
  is wrapped (config errors keep their own message): on error write `error.message` (and the
  cause's message) to stderr with `console.error`, set `process.exitCode = 1` and return before
  `serve` — not `process.exit(1)`, which can cut off stderr. No stack trace needed.
- `src/services/database/Claude.md`, `src/Claude.md` (drop `ensureDatabaseFolderExists`),
  `.claude/specs/e2e-flows.md` (flow "Keep tasks after a restart").

## Tests to write (test-designer)
- `src/components/tasks/task-persistence.test.ts` (integration) — AC-1: temp file DB; app 1
  adds 'First' then 'Second' through `app.request` (`POST /tasks`, then `POST /tasks/<id>/done`
  for Second; read ids from the DB or from the rendered rows); `database.close()`; new
  connection + `createApp` on the same file; `GET /` → two rows in order, First unchecked,
  Second checked + disabled. Reuse `src/test-support/task-test-database.ts` and
  `read-task-rows-from-html.ts` (written with F1's tests).
- `src/startup-database-failure.test.ts` (integration) — AC-3: make a temp regular file
  `<tmp>/not-a-folder`; spawn `node_modules/.bin/tsx src/index.ts` (cwd = repo root) with env
  `{ ...process.env, APP_ENV: 'test', APP_PORT: '39123', DATABASE_URL: '<tmp>/not-a-folder/todo.db' }`
  (keep `PATH`); kill after 5 s if still running — a timeout kill is a FAILURE, not a non-zero
  exit; expect a non-zero exit code within 5 s and stderr containing
  `Cannot open database at <tmp>/not-a-folder/todo.db`. In `finally`, kill any surviving child and
  remove the temp folder. Vitest timeout ~15 s.
- `tests/task-persistence.spec.ts` (Playwright e2e) — AC-2, see below.

## Test setup choices
- AC-1 and AC-3 never touch `data/todo-app.db` or port 3000.
- AC-2 is the only test that must use the shared running app and its real file. It:
  1. adds two tasks with unique titles (`Persist A <timestamp>`, `Persist B <timestamp>`)
     through the F2 form on `/`, ticks B's checkbox (F3);
  2. runs `docker compose up -d --force-recreate --wait app` from the repo root
     (`execFileSync('docker', [...], { cwd: repoRoot })`, timeout ~120 s);
  3. asserts `existsSync('data/todo-app.db')`, reloads `/`, finds both rows by title, asserts
     A comes before B, A unchecked, B checked + disabled.
  It leaves the app running (recreate + `--wait` brings it back healthy) — it restarts the
  shared app, so `shared_state` is set and F4 sits **alone in its group**. Two rows are left in
  the dev DB (accepted; titles are unique; no e2e test in this sprint expects an empty list).
  Ticking B works because F3's checkbox auto-submits its form (`onchange="this.form.submit()"`).
  `playwright.config.ts` has `workers: 1` (set with F2's tests), so the recreate cannot break a
  parallel spec. Spec header says e2e needs exclusive use of the dev app. Test timeout ~180 s.
- Run commands: `npx vitest run src/components/tasks/task-persistence.test.ts src/startup-database-failure.test.ts`,
  `./init.sh`, `npx playwright test tests/task-persistence.spec.ts`.

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | Open the database or fail loudly at startup | src/services/database/database-connection.ts, src/config.ts, src/index.ts | S |
| T2 | Docs: database Claude.md, src Claude.md and e2e flow | src/services/database/Claude.md, src/Claude.md, .claude/specs/e2e-flows.md | S |

## Critique (second opinion: gemini-4-argon, kimi-k3.1-pro)
Applied: fold the fail-loud open into `openDatabaseConnection` (no second function); wrap only the
database open; `process.exitCode = 1` + return instead of `process.exit(1)`; spawn with
`...process.env`, timeout kill counts as failure, cleanup in `finally`; `workers: 1` noted.
Rejected: clean up / snapshot the dev database after AC-2 (no delete feature, and no test expects an
empty list); "ticking does not post" (F3's checkbox auto-submits).
