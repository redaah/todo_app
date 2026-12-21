# F1 — See the task list: code design

Written by code-architect during sprint-plan (sprint-001). Screen spec: `roadmap/designs/F1-task-list.md`.

## Problem
`GET /` lists every saved task, oldest first (ties → lower id), open and done together;
"No tasks yet" when empty. Creating the app creates the `tasks` table if missing. Titles
are HTML-escaped. If loading fails → 500 "Could not load tasks", no SQLite/stack details.
F2 and F3 extend this design without rewriting it.

## Approach
- `createApp(database: DatabaseSync)` takes an open connection; `index.ts` opens it from
  `DATABASE_URL`; tests open their own temp or `:memory:` connection. No global connection.
- `createApp` calls `createTasksTableIfMissing(database)` before mounting routes.
- New component `src/components/tasks/`: SQL in `task-queries.ts`, HTML in
  `task-list-page.ts`, routes in `task-routes.ts` (Hono sub-app, `app.route('/', ...)`).
- New service `src/services/html/`: `escapeHtml`, `renderHtmlDocument`, `renderErrorPage`.
- GET handler wraps the query in try/catch → `console.error` + 500 `renderErrorPage('Could not load tasks')`.
- Created time stored as `created_at_ms INTEGER` (whole ms).
- Note: architecture.md says SQL in `services/database/`, but `src/components/Claude.md`
  puts task SQL in the component; this design follows `components/Claude.md`.

## File operations
Create:
- `src/components/tasks/task-types.ts` — `Task { id; title; done; createdAtMs }`
- `src/components/tasks/task-table-schema.ts` — `createTasksTableIfMissing`
- `src/components/tasks/task-queries.ts` — `listTasksOldestFirst` (+ private `mapRowToTask`, type-checks columns)
- `src/components/tasks/task-list-page.ts` — `TaskListPageView`, `renderTaskListPage`, `renderTaskRow`
- `src/components/tasks/task-routes.ts` — `createTaskRoutes` (+ private `respondWithTaskListPage`)
- `src/components/tasks/index.ts`, `src/components/tasks/Claude.md`
- `src/services/html/escape-html.ts`, `html-document.ts`, `index.ts`, `Claude.md`
- `src/test-support/Claude.md` (test-only helpers, excluded from build)

Modify:
- `src/app.ts` — `createApp(database)`, table creation, mount task routes, keep `/health`
- `src/index.ts` — keep `ensureDatabaseFolderExists`, pass the one connection to `createApp`
- `tsconfig.build.json` — exclude `src/test-support/`
- `src/Claude.md`, `src/services/Claude.md`, `src/components/Claude.md`, `.claude/specs/glossary.md`,
  `.claude/specs/e2e-flows.md` (flow "See the task list")

## Tests to write (test-designer)
- `src/health.test.ts` (update) — `createApp(openDatabaseConnection(':memory:'))`
- `src/components/tasks/task-list-route.test.ts` (integration) — AC-1, AC-2, AC-4, AC-5
  (split AC-5 into `task-list-route-errors.test.ts` if over ~80 lines)
- `src/components/tasks/task-queries.test.ts` (unit) — AC-3, older wins over id, empty → [], done → boolean
- `src/services/html/escape-html.test.ts` (unit, supports AC-4)
- Helper `src/test-support/task-test-database.ts` —
  `createTempTaskDatabasePath()` → `{ databaseUrl, removeTempDatabase() }` (mkdtemp + `/todo.db`,
  file NOT created; used by AC-1);
  `openTempTaskDatabase()` → `{ database, databaseUrl, removeTempDatabase() }` (built on the path
  helper, opens the connection — the file now exists);
  `seedTask(database, { title, done, createdAtMs, id? }): number`
- Helper `src/test-support/read-task-rows-from-html.ts` — `readTaskRowsFromHtml(html)` →
  `{ rowHtml, titleHtml, checkboxChecked, checkboxDisabled }[]` (regex, no DOM lib)

## Test setup choices
- One temp DB file per integration test; `afterEach`: `if (database.isOpen) database.close()`,
  then `removeTempDatabase()`. Unit tests (and `health.test.ts`): `:memory:` +
  `createTasksTableIfMissing`, connection closed in `afterEach`. Never touch `data/todo-app.db`.
- AC-1: `createTempTaskDatabasePath()`; path via
  `loadConfig({ APP_ENV: 'test', APP_PORT: '3000', DATABASE_URL: tempPath })`; assert file absent
  first, then `openDatabaseConnection` → `createApp` → `GET /` → file exists.
- Seed fixed `Date.UTC(2026,0,1,10,0)` / `10:05`. In AC-2 seed 'Buy milk' (10:05, done) first so
  it gets the lower id — proves order comes from created time. Seed after `createApp`.
- AC-3: explicit ids seeded in reverse (`id: 2` then `id: 1`), same time → expect `[1, 2]`.
  (Cannot catch a missing tie-break since SQLite tends to return id order; checker reads the ORDER BY.)
- AC-5: `database.exec('DROP TABLE tasks')` after `createApp`; capture the real SQLite message;
  silence `console.error` with `vi.spyOn`, restore in `afterEach`.
- **Markup contract** (F2/F3 keep it): double-quoted attributes; each task
  `<li data-testid="task-row">…</li>`; exactly one `<input type="checkbox"…>` per row, bare
  `checked disabled` when done (screen spec: done is final from F1 on); checkbox named by
  `aria-labelledby="task-title-{id}"` (no title text in attributes); title in `<span data-testid="task-title">…</span>`; empty state
  `<p data-testid="empty-task-list">No tasks yet</p>`; F3's strike-through goes on the span.
- No ports, no server, no fake clock.

## Interfaces
```ts
export function createApp(database: DatabaseSync): Hono
export interface Task { id: number; title: string; done: boolean; createdAtMs: number }
export function createTasksTableIfMissing(database: DatabaseSync): void
// CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, title TEXT NOT NULL,
//   done INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0,1)), created_at_ms INTEGER NOT NULL)
export function listTasksOldestFirst(database: DatabaseSync): Task[] // ORDER BY created_at_ms, id
export interface TaskListPageView { tasks: Task[] }
export function renderTaskListPage(view: TaskListPageView): string
export function renderTaskRow(task: Task): string
export function createTaskRoutes(database: DatabaseSync): Hono
// private respondWithTaskListPage(c, database, status: 200 | 400, pageExtras)
export function escapeHtml(text: string): string
export function renderHtmlDocument(pageTitle: string, bodyHtml: string): string
export function renderErrorPage(message: string): string
```
Prepare statements on every call so a dropped table throws inside the try.

## How F2, F3, F4 extend this
- F2: `insertTask(database, title, createdAtMs): Task` in task-queries; optional
  `addTaskError?`, `titleDraft?` on `TaskListPageView`; new `add-task-form.ts`
  (`renderAddTaskForm`, `validateTaskTitle`); `.post('/tasks')` using `respondWithTaskListPage(…, 400, …)`.
- F3: `findTaskById`, `markTaskDone` in task-queries; change only `renderTaskRow`;
  `.post('/tasks/:id/done')` with `renderErrorPage('Task not found')` 404.
- F4: wraps `openDatabaseConnection` failure as `Cannot open database at <path>`; `createApp` unchanged.

## Risks
- Error text leaking into 500 body → catch in handler, fixed message.
- `createApp` signature breaks `health.test.ts` → test-designer updates it.
- Regex row parsing vs later markup changes → markup contract above.

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | HTML service (escape + document + error page) | src/services/html/escape-html.ts, html-document.ts, index.ts, Claude.md | S |
| T2 | Task type, table schema and list query | src/components/tasks/task-types.ts, task-table-schema.ts, task-queries.ts | M |
| T3 | Task list page rendering | src/components/tasks/task-list-page.ts | M |
| T4 | Routes and app wiring | src/components/tasks/task-routes.ts, index.ts, Claude.md; src/app.ts; src/index.ts; tsconfig.build.json; src/test-support/Claude.md | M |
| T5 | Docs: Claude.md files, glossary, e2e-flows, architecture (component-owned SQL) | src/Claude.md, src/services/Claude.md, src/components/Claude.md, .claude/specs/glossary.md, .claude/specs/e2e-flows.md, .claude/specs/architecture.md | S |

## Critique (second opinion: gemini-4-argon, kimi-k3.1-pro)
Applied: split the temp-DB helper (AC-1 needs a path with no file); `disabled` added to the done
row contract; `isOpen` guard and closing `:memory:` connections; keep `ensureDatabaseFolderExists`
in `index.ts`; reconcile `architecture.md` with component-owned SQL in T5.
Rejected: drop `respondWithTaskListPage`'s 400/extras (F2 uses it in this same sprint); assert the
SQL text for AC-3 (ties the test to internals — checker reads the ORDER BY); skip e2e-flows (the
flow map lists flows with `E2E: MISSING`).
