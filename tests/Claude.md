# tests/

Playwright e2e tests (`testDir` in `playwright.config.ts`). They hit the running app
over real HTTP or in Chromium at `http://localhost:3000`, so run `./init.sh` first.

## Files
- `health.spec.ts` — `GET /health` answers 200 `{"status":"ok"}` on the running app
- `seed.spec.ts` — seed for the Playwright generator agent; opens `/health`
- `add-task.spec.ts` — add a task through the form; the new task is the last row
  (leaves one row in `data/todo-app.db` per run)
- `complete-task.spec.ts` — add tasks A and B, tick A; after a reload A is struck through,
  checked and disabled, B stays open (leaves two rows per run)
- `task-persistence.spec.ts` — add A and B, tick B, recreate the app container
  (`docker compose up -d --force-recreate --wait app`), reload; both rows are still there
  in order with their done state (leaves two rows per run)

## Conventions
- Files `<flow>.spec.ts`; one flow per file, named after `.claude/specs/e2e-flows.md`
- Specs share the one running dev app and its database file, so `playwright.config.ts`
  sets `workers: 1`. Titles are unique per run; find rows by title, never by count
- Find the add-task input with `getByLabel('Title', { exact: true })`. Each task checkbox
  is labelled by its task title, so a loose match could also hit a leftover task whose
  title contains "title"
- Why the specs share the dev app: `.claude/adrs/ADR-005-e2e-specs-share-the-dev-app.md`
- Unit and integration tests are not here: they sit next to the code as `src/**/*.test.ts`
- The healer agent may fix selectors, waits and setup only; never assertions
- Run: `npx playwright test`
