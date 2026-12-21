# src/components/tasks/

The Task component (glossary: Task): the home page that lists saved tasks, adds new ones
and marks them done.

## Files
- `index.ts` — public API: `createTaskRoutes`, `createTasksTableIfMissing` (only these two;
  other files in this folder import `Task` straight from `task-types.ts`)
- `task-types.ts` — `Task { id, title, done, createdAtMs }`
- `task-table-schema.ts` — `createTasksTableIfMissing(database)`: `tasks` table
  (`id`, `title`, `done` 0/1, `created_at_ms`)
- `task-queries.ts` — plain SQL: `listTasksOldestFirst` (`ORDER BY created_at_ms, id`),
  `insertTask` (trusts its caller: title already validated), `findTaskById`,
  `markTaskDone` (sets `done = 1` only; never back to 0)
- `task-id-param.ts` — `parseTaskIdParam`: strict URL id (digits, no leading zero, safe integer)
- `task-not-found-page.ts` — `renderTaskNotFoundPage`: 404 "Task not found" + "Back to tasks"
  link; never echoes the URL id
- `add-task-form.ts` — `validateTaskTitle` (trim, 1-200 code points, `AppError` on refusal),
  `renderAddTaskForm` (glossary: Add-task form)
- `task-list-page.ts` — HTML: `renderTaskListPage` (heading, add-task form, list); the
  row markup comes from `renderTaskRow`, a private helper (not exported)
- `task-routes.ts` — `createTaskRoutes(database)`: `GET /`; a read failure answers
  500 "Could not load tasks" and logs the real error to stderr. `POST /tasks`: Hono's
  `bodyLimit` refuses bodies over 64 KiB with 413 before reading them; a body that is not
  a readable form counts as a missing title; refused title → 400 home page with the error;
  saved → 303 to `/`; insert failure → 500 "Could not save task".
  `POST /tasks/:id/done`: bad or unknown id → 404 page, no change;
  open or already done → 303 to `/`; no try/catch (Hono's default 500)
- `*.test.ts` — unit and in-process integration tests (`createApp(database).request`)

## Dependencies
- `services/html` (escaping, page shell, error page)
- `node:sqlite` `DatabaseSync` passed in by `src/app.ts`; no global connection

## Conventions
- Task SQL lives here, not in `services/database/` (that service only opens the connection)
- Prepare statements on every call so a missing table throws inside the route's try
- Markup contract (tests read it): `<li data-testid="task-row">`, one checkbox first in
  the row named by `aria-labelledby="task-title-{id}"`, bare `checked disabled` when done,
  title in `<span data-testid="task-title">` (`task-title--done` when done). Open rows wrap
  the checkbox in `<form class="task-done-form" method="post" action="/tasks/{id}/done">`
  with `onchange="this.form.submit()"`; done rows have no form. Empty state:
  `<p data-testid="empty-task-list">`
- Titles in rows are escaped and only appear as element text, never inside an attribute;
  the only attribute that holds user text is the form input's escaped `value` (draft)
- Form markup: `<form data-testid="add-task-form">`, `<input id="task-title" name="title">`
  without `maxlength`/`required`; on error `aria-invalid` + `aria-describedby` and
  `<p id="task-title-error" role="alert" data-testid="add-task-error">`
- Why: `.claude/adrs/ADR-002-server-validates-form-input.md` (form input),
  `.claude/adrs/ADR-004-task-row-markup-contract.md` (row markup)
- Design: `roadmap/designs/F1-code-design.md`, screen spec `roadmap/designs/F1-task-list.md`;
  F2: `roadmap/designs/F2-code-design.md`, `roadmap/designs/F2-add-task-form.md`;
  F3: `roadmap/designs/F3-code-design.md`, `roadmap/designs/F3-complete-task.md`
