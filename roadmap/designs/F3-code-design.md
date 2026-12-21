# F3 — Complete a task: code design

Written by code-architect during sprint-plan (sprint-001). Screen spec: `roadmap/designs/F3-complete-task.md`.
Extends F1 (`roadmap/designs/F1-code-design.md`) and sits beside F2.

## Approach
- Add `findTaskById`, `markTaskDone` to `task-queries.ts`; change only `renderTaskRow`;
  add `.post('/tasks/:id/done')` to `createTaskRoutes`.
- Route: strict id parse (digits only, no leading zero, safe integer) → 404 if bad →
  `findTaskById` → 404 if missing → `markTaskDone` if open → `c.redirect('/', 303)`.
  Checking existence first tells "already done" (303) from "missing" (404).
- No try/catch in the POST handler: an unexpected DB error goes to Hono's default 500 (no details).
- 404 page: `renderTaskNotFoundPage()` (heading "Task not found", link "Back to tasks" to `/`;
  never echoes the URL id), built on F1's `renderHtmlDocument`.
- **Decision on the screen-spec conflict:** keep F1's `aria-labelledby="task-title-{id}"`; drop the
  F3 spec's `aria-label="Mark {title} done"` / `"{title} is done"`. Titles appear only as escaped
  element text (F1 markup contract, AC-4 check has one place to look); the accessible name is the
  title and the checked/disabled state says "done". e2e can use `getByRole('checkbox', { name: title, exact: true })`.

## Row markup (keeps F1's contract)
Open row:
```html
<li data-testid="task-row"><form class="task-done-form" method="post" action="/tasks/{id}/done"><input type="checkbox" aria-labelledby="task-title-{id}" onchange="this.form.submit()"></form><span data-testid="task-title" id="task-title-{id}">{escaped title}</span></li>
```
Done row (no form):
```html
<li data-testid="task-row"><input type="checkbox" aria-labelledby="task-title-{id}" checked disabled><span data-testid="task-title" id="task-title-{id}" class="task-title--done">{escaped title}</span></li>
```
Rules: `type="checkbox"` first attribute; one checkbox per row; no `name`; no attribute value
contains "checked"/"disabled" (the row helper looks for those words).
CSS: `.task-done-form { display: contents }`, `.task-title--done { text-decoration-line: line-through; color: #595959 }`.
F1's checkbox rule must use `[data-testid="task-row"] input[type="checkbox"]`, not `li > input`.

## Interfaces
```ts
export function findTaskById(database: DatabaseSync, taskId: number): Task | undefined
export function markTaskDone(database: DatabaseSync, taskId: number): void // UPDATE … SET done = 1; never back to 0
export function parseTaskIdParam(rawTaskId: string): number | undefined   // /^[1-9][0-9]*$/ + safe integer
export function renderTaskNotFoundPage(): string
export function renderTaskRow(task: Task): string // signature unchanged
// task-routes.ts: .post('/tasks/:id/done', …) as described above; 404 via c.html(renderTaskNotFoundPage(), 404)
```

## Tests to write (test-designer)
Reuse `src/test-support/task-test-database.ts` and `read-task-rows-from-html.ts`.
- `tests/complete-task.spec.ts` (e2e) — AC-1.
- `src/components/tasks/complete-task-route.test.ts` (integration) — AC-2, AC-3, AC-4, AC-5; 404 body
  has no "999"/"abc" and has the "Back to tasks" link to `/` (split 404 cases into `complete-task-route-not-found.test.ts` if over ~80 lines).
- `src/components/tasks/task-row-done-states.test.ts` (integration, `GET /`) — AC-6; open row has
  `action="/tasks/{id}/done"`, `method="post"`, `onchange="this.form.submit()"`; done row has no `<form`;
  done span has `task-title--done`, open does not; `aria-labelledby="task-title-{id}"`.
- `src/components/tasks/task-queries-mark-done.test.ts` (unit, `:memory:`) — findTaskById found/missing;
  markTaskDone sets done, leaves others, idempotent.
- `src/components/tasks/task-id-param.test.ts` (unit) — '1'→1, '999'→999; undefined for 'abc', '', '0',
  '-1', '1.5', '01', '1e3', ' 1', '9007199254740993'.

## Test setup choices
- Integration: temp DB per test → `createApp(database)` → `seedTask(...)`; close + remove in `afterEach`;
  never `data/todo-app.db`; fixed `Date.UTC(2026,0,1,10,0)`/`10:05`; `app.request('/tasks/{id}/done', { method: 'POST' })`.
- "Every row identical" (AC-3/4): snapshot `SELECT * FROM tasks ORDER BY id` before/after, `toEqual`.
- AC-5: seed done task; also check title and `created_at_ms` unchanged.
- e2e (shared running app from `./init.sh`, rebuilt so it has the F3 code): create A and B through the
  F2 form with unique titles `Complete A ${stamp}` / `Complete B ${stamp}`
  (`stamp = ${Date.now()}-${random}`); find rows by exact title, never by position or count;
  `rowA.getByRole('checkbox').click()` (not `.check()`), wait `toBeDisabled()`, `page.reload()`,
  pathname '/'; A title `toHaveCSS('text-decoration-line', 'line-through')`, checked + disabled; B not
  struck, unchecked, enabled. Leaves its rows behind (no delete in the MVP).

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | Find and mark-done task queries | src/components/tasks/task-queries.ts | S |
| T2 | Strict task id parser for URL ids | src/components/tasks/task-id-param.ts | S |
| T3 | Task row open/done states (form + inline submit, strike-through CSS, long-title CSS: `overflow-wrap: anywhere`, `align-items: flex-start`, checkbox `flex-shrink: 0`) | src/components/tasks/task-list-page.ts (or new task-row.ts if over 150 lines), src/services/html/html-document.ts | M |
| T4 | Complete-task route and 404 page | src/components/tasks/task-routes.ts, src/components/tasks/task-not-found-page.ts | S |
| T5 | Docs: component Claude.md, glossary (only if a new term), e2e flow | src/components/tasks/Claude.md, .claude/specs/glossary.md, .claude/specs/e2e-flows.md | S |

## Critique (second opinion: gemini-4-argon, kimi-k3.1-pro)
Applied: screen spec F3-complete-task.md amended to aria-labelledby (no silent override);
long-title CSS added to T3; 404 test also checks the "Back to tasks" link; glossary edit only if a
new term appears.
Rejected: folding the id parser and 404 page into other files (one job per file; both reviewers
split on it); a dedicated e2e app/database (F4 AC-2 needs the real app; `workers: 1` is set with
F2's tests and specs find rows by unique title).
