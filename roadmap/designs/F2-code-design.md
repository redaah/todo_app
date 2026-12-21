# F2 — Add a task: code design

Written by code-architect during sprint-plan (sprint-001). Screen spec: `roadmap/designs/F2-add-task-form.md`.
Extends F1 (`roadmap/designs/F1-code-design.md`) exactly as its "How F2, F3, F4 extend this" says.

## Approach
- `insertTask` in `task-queries.ts`; `TaskListPageView` gains optional `addTaskError?`, `titleDraft?`.
- New `add-task-form.ts`: `validateTaskTitle`, `renderAddTaskForm`.
- `.post('/tasks')` in `task-routes.ts`, reusing F1's private `respondWithTaskListPage(c, database, 400, extras)`
  so the 400 page is the real home page.
- Validate once at the route boundary; `insertTask` trusts its caller (design-by-contract).
- Length counts code points: `[...trimmed].length`. No `maxlength`/`required` on the input.
- Time from `Date.now()` in the handler, passed into `insertTask`. No fake clock.
- F1's markup contract unchanged; the form fills F1's slot between `<h1>` and the list.
- `src/app.ts`, `src/index.ts` unchanged.

## Interfaces
```ts
// task-queries.ts — precondition: title validated; postcondition: one new row, done=false
export function insertTask(database: DatabaseSync, title: string, createdAtMs: number): Task
// INSERT INTO tasks (title, done, created_at_ms) VALUES (?, 0, ?) RETURNING ...  (prepared per call)

// add-task-form.ts
export const MAX_TASK_TITLE_CODE_POINTS = 200
export const TITLE_REQUIRED_MESSAGE = 'Title is required'
export const TITLE_TOO_LONG_MESSAGE = 'Title must be 200 characters or fewer'
export type TaskTitleValidation =
  | { ok: true; title: string }            // trimmed
  | { ok: false; error: AppError }         // errorCode TASK_TITLE_REQUIRED | TASK_TITLE_TOO_LONG
export function validateTaskTitle(rawTitle: string | undefined): TaskTitleValidation // undefined → required
export interface AddTaskFormState { addTaskError?: string; titleDraft?: string }
export function renderAddTaskForm(state: AddTaskFormState): string

// task-list-page.ts
export interface TaskListPageView { tasks: Task[]; addTaskError?: string; titleDraft?: string }
```
`AppError` = `{ errorCode, message, context? }` (design-by-contract §4), local to add-task-form.ts unless F1 made one.

**Form markup** (double-quoted attributes):
`<form method="post" action="/tasks" data-testid="add-task-form">`,
`<label for="task-title">Title</label>`,
`<input id="task-title" name="title" type="text" autocomplete="off" autofocus value="{escaped titleDraft}">`,
`<button type="submit">Add</button>`. On error the input also gets
`aria-invalid="true" aria-describedby="task-title-error"` and below it
`<p id="task-title-error" role="alert" data-testid="add-task-error">{escaped message}</p>`.

**POST /tasks:** `parseBody()` → title if string else `undefined` → `validateTaskTitle`.
Fail → `respondWithTaskListPage(c, database, 400, { addTaskError, titleDraft })` (required: draft `''`;
too long: raw value as typed). Pass → `insertTask(database, title, Date.now())` → `c.redirect('/', 303)`.
Insert throws → `console.error` + 500 `renderErrorPage('Could not save task')` (copy assumed; no AC).

## Tests to write (test-designer)
Reuse `src/test-support/task-test-database.ts` and `read-task-rows-from-html.ts` (from F1's tests).
- `src/components/tasks/add-task-route-errors.test.ts` (integration) — AC-2 (spaces only; no title
  field), AC-3 (201 'a'): 400, body has `data-testid="add-task-form"` + exact error text, seeded row
  still in body, count unchanged; AC-3 input keeps the 201 'a's.
- `src/components/tasks/add-task-route.test.ts` (integration) — AC-4 ('  Buy milk  ' → 303, Location
  '/', +1, title 'Buy milk', done false, created within 5 s), AC-5 (2 spaces + 200 '😀' + 2 spaces).
- `src/components/tasks/add-task-form.test.ts` (unit) — validateTaskTitle edges (undefined, '', '   ',
  200/201 'a', 200/201 emoji, tabs/newlines trimmed); renderAddTaskForm escapes draft, no
  aria-invalid/error without error, never `maxlength`/`required`, error has role=alert + aria-describedby.
- `src/components/tasks/task-insert-query.test.ts` (unit, `:memory:`) — insertTask returns new id,
  done false, given time; one row added.
- `tests/add-task.spec.ts` (Playwright e2e) — AC-1.

## Test setup choices
- Integration: one temp DB per test (`openTempTaskDatabase()` → `createApp(database)`), close + remove
  in `afterEach`; never `data/todo-app.db`. Seed one task in error tests so "unchanged" is checked above
  zero. Count via `listTasksOldestFirst(database).length`. Post with
  `content-type: application/x-www-form-urlencoded` and `new URLSearchParams(...)`; "no title field" →
  `{ other: 'x' }`. AC-4: record `Date.now()` before the request.
- E2E against `./init.sh` app (shared `data/todo-app.db`): unique title `Buy milk ${Date.now()}`;
  `getByLabel('Title').fill`, click `getByRole('button', { name: 'Add' })` while waiting for the POST
  /tasks response (status 303); assert pathname '/', `getByTestId('task-row').last()` contains the
  title and its checkbox is unchecked. Leaves its row behind (no delete feature) — say so in the spec
  header.
- Set `workers: 1` in `playwright.config.ts` (test setup, by test-designer): F3's e2e adds rows and F4's
  recreates the container, which would race the "last row" check.

## Risks
- `.length` counts emoji as 2 → code points + 200/201 emoji tests.
- Draft injected into `value="..."` → escapeHtml escapes quotes; unit test.
- Style: F2 spec error colour `#b00020` vs F1 token `--color-danger` → use `var(--color-danger)`.

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | Insert-task query | src/components/tasks/task-queries.ts | S |
| T2 | Title validation and add-task form rendering | src/components/tasks/add-task-form.ts | M |
| T3 | Form on the home page (view fields, slot, form CSS per screen spec: `#767676` input border, inline-flex row with 8px gap wrapping on narrow screens, 16px below, fixed input width) | src/components/tasks/task-list-page.ts, src/services/html/html-document.ts | S |
| T4 | POST /tasks route (303, 400 re-render, 500 on insert failure) | src/components/tasks/task-routes.ts, src/components/tasks/index.ts | M |
| T5 | Docs: component Claude.md, glossary, e2e flow "Add a task", tests index | src/components/tasks/Claude.md, .claude/specs/glossary.md, .claude/specs/e2e-flows.md, tests/Claude.md | S |

`src/components/tasks/index.ts` changes only if new functions become public exports.
The try/catch wraps only `insertTask` (not `parseBody` or the 400 re-render).

## Critique (second opinion: gemini-4-argon, kimi-k3.1-pro)
Applied: full form CSS from the screen spec in T3; narrow try/catch; index.ts only if exports change;
spec header says e2e needs exclusive use of the dev app.
Rejected: `workers: 1` as a build task (it is test setup — test-designer owns it, implementers never
edit tests/config); dropping the 303 response wait (it proves a real POST happened); dropping
`AppError` (design-by-contract.md asks for that error shape); merging `task-insert-query.test.ts`
into F1's committed `task-queries.test.ts` (keeps F1's tests untouched); a disposable e2e database
(F4 AC-2 must use the real app and file).
