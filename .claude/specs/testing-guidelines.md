# Testing Guidelines

Tests are the **pass/fail judges** for agent-written code. If the tests pass, lint is
clean and types check, the work is done; nothing else counts.

## 1. Three Kinds of Test

| Kind | What it proves | How it runs |
|------|----------------|-------------|
| Unit | One function or module is correct | In-process (vitest), no browser, no network |
| Integration | Parts work together (components + Dexie database) | In-process: React Testing Library in jsdom, IndexedDB from `fake-indexeddb` |
| E2E | The running app works for a user | Real browser (Playwright) against the app started by `./init.sh` |

Name each test by what it really is. A test that renders a component in jsdom is an
**integration** test, even if it clicks buttons.

## 2. Commands for This Stack

| Unit + integration | E2E (after `./init.sh`) | Coverage | Types | Lint |
|--------------------|-------------------------|----------|-------|------|
| `npm run test` (`vitest run`) | `npx playwright test` | `npx vitest run --coverage` | `npm run typecheck` | `npm run lint` |

Run from the repo root (or `npm --prefix <repo> run <script>`, `env -C <repo> npx playwright test`).

## 3. Location and Names

- Test files follow `naming-conventions.md`: `<name>.test.ts(x)` next to the code it
  tests (vitest), `<name>.spec.ts` in `tests/` (Playwright).
- Playwright e2e tests live in `tests/` (the Playwright config's `testDir`) and the
  browser plans its planner writes live in `specs/` at the repo root.
- `src/test-setup.ts` loads `fake-indexeddb/auto` and the jest-dom matchers for every
  vitest file.

## 4. Patterns (vitest + React Testing Library)

- `describe` / `it`; one behaviour per `it`.
- Query by role and visible text (`getByRole('heading', { name: 'Lanes' })`), not by
  class names or test ids, unless nothing else is stable.
- Give each test its own database name (or delete the database in `afterEach`) so
  tests do not share IndexedDB state.
- Pass "today" into date rules (overdue, due this week) instead of reading the clock.

## 5. Size and Style

- Keep test files small (about 60 lines is ideal).
- Name tests after behaviour, not implementation.
- Many small tests beat a few big ones.
- Cover the happy path, the failure modes and the edges.

## 6. Agent Rules

- Tests written before the code are fixed: implementers never edit them.
- Type checking runs with the tests; a type error fails just like a test failure.
- Contract tests: invalid input must fail with the documented error
  (see `design-by-contract.md`).

## 7. Playwright Test Agents (web apps)

The **healer** agent may fix selectors, waits and test setup only. It must never change
an assertion or an expected value, and never mark a test skipped or `test.fixme()`.
A test it cannot fix is reported as failing.
