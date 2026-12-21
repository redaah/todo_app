# E2E Flow Map

Lists every end-to-end flow in this product: where it starts, which code it runs
through, and which test drives it.

It answers three questions:
- **What code is live?** Code listed under some flow, plus the public API, is live.
  Anything else is a dead-code candidate.
- **Which flows are tested?** A flow whose test is `MISSING` has no e2e coverage.
- **What does a change affect?** Find the file in the code indexes below.

`/sprint-zero` seeds it with the health check. The `doc-syncer` agent (run by `/deploy`)
keeps it current as flows land.

---

## Format

One `## Flow — <name>` section per flow. Required fields:

- **Entry point** — where the flow starts: route, page, CLI command, event handler,
  scheduled job or public-API export.
- **Code index** — files and key symbols the flow runs through, in call order, written
  as `path:symbol`. Names follow `naming-conventions.md`.
- **Integration test** — the in-process test (app called without a network), or `MISSING`.
- **E2E test** — the test that hits the running app over real HTTP or in a real browser
  (Playwright, after `./init.sh`), or `MISSING`.

Optional: **Notes** for dynamic dispatch, reflection or outside callers.

Keep this file ≤ 150 lines. If it grows past that, split it into `.claude/specs/e2e-flows/`
with one file per domain and an index here.

---

## Template

```markdown
## Flow — <verb + object, e.g. "Add a todo item">

- **Entry point:** `<path:symbol>` (<route | page | CLI | handler | job | public API>)
- **Code index:**
  - `<path:symbol>`
  - `<path:symbol>`
- **Integration test:** `<path>` (or `MISSING`)
- **E2E test:** `<path>` (or `MISSING`)
- **Notes:** <optional>
```

---

## Flows

## Flow — Health check
- **Entry point:** `src/app.ts:createApp` (route `GET /health`)
- **Code index:**
  - `src/index.ts:startServer`
  - `src/config.ts:loadConfig`
  - `src/app.ts:createApp` (`GET /health` handler)
- **Integration test:** `src/health.test.ts`
- **E2E test:** `tests/health.spec.ts` (written in Phase 8)

## Flow — See the task list
- **Entry point:** `src/components/tasks/task-routes.ts:createTaskRoutes` (route `GET /`)
- **Code index:**
  - `src/index.ts:startServer` (opens the connection)
  - `src/app.ts:createApp` → `src/components/tasks/task-table-schema.ts:createTasksTableIfMissing`
  - `src/components/tasks/task-routes.ts:respondWithTaskListPage`
  - `src/components/tasks/task-queries.ts:listTasksOldestFirst`
  - `src/components/tasks/task-list-page.ts:renderTaskListPage`, `renderTaskRow` (private)
  - `src/services/html/escape-html.ts:escapeHtml`
  - `src/services/html/html-document.ts:renderHtmlDocument`, `renderErrorPage` (500)
- **Integration test:** `src/components/tasks/task-list-route.test.ts`,
  `src/components/tasks/task-list-route-errors.test.ts`
- **E2E test:** MISSING (the add-task and complete-task specs open `/` and read its rows)

## Flow — Add a task
- **Entry point:** `src/components/tasks/task-routes.ts:createTaskRoutes` (route `POST /tasks`,
  form on `GET /`)
- **Code index:**
  - `src/components/tasks/task-list-page.ts:renderTaskListPage` → `add-task-form.ts:renderAddTaskForm`
  - `src/components/tasks/task-routes.ts:createTaskRoutes` (`bodyLimit` 64 KiB → 413)
  - `src/components/tasks/task-routes.ts:handleAddTaskPost` → `readPostedTitle` (an
    unreadable form body counts as no title → 400 "Title is required")
  - `src/components/tasks/add-task-form.ts:validateTaskTitle`
  - `src/components/tasks/task-queries.ts:insertTask`
  - `src/components/tasks/task-routes.ts:respondWithTaskListPage` (400 re-render)
  - `src/services/html/html-document.ts:renderErrorPage` (500 "Could not save task")
- **Integration test:** `src/components/tasks/add-task-route.test.ts`,
  `src/components/tasks/add-task-route-errors.test.ts`
- **E2E test:** `tests/add-task.spec.ts`
- **Notes:** the e2e spec leaves one row in `data/todo-app.db` per run (no delete feature)

## Flow — Complete a task
- **Entry point:** `src/components/tasks/task-routes.ts:createTaskRoutes` (route
  `POST /tasks/:id/done`, checkbox form in each open row on `GET /`)
- **Code index:**
  - `src/components/tasks/task-list-page.ts:renderTaskRow` (private; open row form, done row state)
  - `src/components/tasks/task-routes.ts:handleCompleteTaskPost`
  - `src/components/tasks/task-id-param.ts:parseTaskIdParam`
  - `src/components/tasks/task-queries.ts:findTaskById`, `markTaskDone`
  - `src/components/tasks/task-not-found-page.ts:renderTaskNotFoundPage` (404)
- **Integration test:** `src/components/tasks/complete-task-route.test.ts`,
  `src/components/tasks/complete-task-route-not-found.test.ts`,
  `src/components/tasks/task-row-done-states.test.ts`
- **E2E test:** `tests/complete-task.spec.ts`
- **Notes:** the e2e spec leaves two rows in `data/todo-app.db` per run (no delete feature)

## Flow — Keep tasks after a restart
- **Entry point:** `src/index.ts:startServer` (server startup)
- **Code index:**
  - `src/config.ts:loadConfig` (`DATABASE_URL`)
  - `src/index.ts:openDatabaseOrReportFailure` (stderr message, exit code 1, no stack)
  - `src/services/database/database-connection.ts:openDatabaseConnection` (creates the
    parent folder, runs `PRAGMA schema_version` so a non-SQLite file fails here, throws
    `Cannot open database at <url>` with `cause`)
  - `src/app.ts:createApp` → the add-task and complete-task flows above
- **Integration test:** `src/components/tasks/task-persistence.test.ts`,
  `src/startup-database-failure.test.ts`, `src/services/database/database-connection.test.ts`
- **E2E test:** `tests/task-persistence.spec.ts`
- **Notes:** the e2e spec recreates the dev container (`docker compose up -d --force-recreate
  --wait app`), so it needs the dev app to itself; it leaves two rows in `data/todo-app.db`
