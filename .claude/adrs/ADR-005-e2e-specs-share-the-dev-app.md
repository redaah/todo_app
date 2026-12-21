# ADR-005: E2E specs share the running dev app and its database file

Status: Accepted (sprint-001, F2 to F4)

## Context

Playwright specs run against the app started by `./init.sh` on port 3000. F4 must prove
that tasks survive recreating the real container, so it needs the real app and the real
file `data/todo-app.db`. There is no delete feature to clean up after a test.

## Decision

- All e2e specs use the shared dev app and its database file; there is no separate e2e
  database.
- `playwright.config.ts` sets `workers: 1`. Specs run one at a time, because one checks
  the last row and another recreates the container.
- Each spec makes unique titles (time stamp plus random text) and finds rows by exact
  title, never by position or count, except the add-task spec's "last row" check.
- Specs leave their rows behind; spec headers say so.
- `tests/task-persistence.spec.ts` runs `docker compose up -d --force-recreate --wait app`
  and leaves the app running and healthy.

## Consequences

- The dev database grows by a few rows per e2e run. No e2e test may expect an empty list.
- E2E runs are slower and cannot run in parallel.
- Running e2e needs the dev app to itself; a failed persistence run may need `./init.sh`.
- When a delete feature lands, specs can clean up their own rows.

Source: `roadmap/designs/F2-code-design.md`, `roadmap/designs/F4-code-design.md`.
