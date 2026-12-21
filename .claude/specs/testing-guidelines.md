# Testing Guidelines

Tests are the **pass/fail judges** for agent-written code. If the tests pass, lint is
clean and types check, the work is done; nothing else counts.

## 1. Three Kinds of Test

| Kind | What it proves | How it runs |
|------|----------------|-------------|
| Unit | One function or module is correct | In-process, no network, no database server |
| Integration | Parts work together (routes, database, services) | In-process: the app is called directly, no real HTTP |
| E2E | The running app works for a user | Real HTTP or a real browser (Playwright) against `./init.sh` |

Name each test by what it really is. A test that calls the app in-process is an
**integration** test, even if it hits a route.

## 2. Commands for This Stack

| Stack | Unit + integration | E2E | Lint | Types |
|-------|--------------------|-----|------|-------|
| TypeScript (Hono, vitest) | `npx vitest run` | `npx playwright test` (after `./init.sh`) | `npx eslint .` | `npx tsc --noEmit` |

### Patterns (vitest + Hono)

- `describe` / `it` blocks; one behaviour per `it`.
- Integration tests call the app in-process with `app.request('/path')`; no server,
  no real HTTP. Build the app with a temporary SQLite file (or `:memory:`) per test.
- Vitest runs only `src/**/*.test.ts`; Playwright's `tests/` folder is excluded.
- E2E: Playwright against the app started by `./init.sh` (`baseURL`
  `http://localhost:3000`).

## 3. Location and Names

- Test files follow `naming-conventions.md` for this stack: `<name>.test.ts` for
  vitest, `<name>.spec.ts` for Playwright.
- Unit and integration tests sit next to the code they test, or under `tests/` with a
  clear mapping back.
- Playwright e2e tests live in `tests/` (the Playwright config's `testDir`) and the
  browser plans its planner writes live in `specs/` at the repo root.

## 4. Size and Style

- Keep test files small (about 60 lines is ideal).
- Name tests after behaviour, not implementation.
- Many small tests beat a few big ones.
- Cover the happy path, the failure modes and the edges.

## 5. Agent Rules

- Tests written before the code are fixed: implementers never edit them.
- Type checking runs with the tests; a type error fails just like a test failure.
- Contract tests: invalid input must fail with the documented error
  (see `design-by-contract.md`).

## 6. Playwright Test Agents (web apps)

The **healer** agent may fix selectors, waits and test setup only. It must never change
an assertion or an expected value, and never mark a test skipped or `test.fixme()`.
A test it cannot fix is reported as failing.
