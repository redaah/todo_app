# ADR-002: The server is the only judge of form input

Status: Accepted (sprint-001, F2; body cap added by /deploy)

## Context

Pages are server-rendered HTML with plain `<form>` posts and no client-side framework.
The add-task title must be 1-200 Unicode code points after trimming. Browser checks
(`maxlength`, `required`) count characters differently (an emoji can count as two) and
are easy to skip. A post can also be huge or not a form at all.

## Decision

- The add-task input has no `maxlength` or `required`. `validateTaskTitle` in
  `src/components/tasks/add-task-form.ts` is the one place that decides.
- Validation runs once, at the route (`POST /tasks`). `insertTask` trusts its caller.
- A refused title re-renders the real home page with 400 and one error line
  (`AppError` shape from `design-by-contract.md`).
- `POST /tasks` uses Hono's `bodyLimit` middleware: bodies over 64 KiB get 413 before
  they are read.
- A body that cannot be read as a form counts as a missing title: 400
  "Title is required", not a 500.

## Consequences

- The rule lives in one function, with unit tests for the edge cases (200 and 201
  emoji, spaces only, missing field).
- Users see the error only after a round trip to the server.
- Later forms follow the same pattern: cap the body, validate at the route, re-render
  with 400.

Source: `roadmap/designs/F2-code-design.md`, `src/components/tasks/task-routes.ts`.
