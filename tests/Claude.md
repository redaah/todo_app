# tests/

Playwright e2e tests (the `testDir` in `playwright.config.ts`). They run in a real
browser against the app started by `./init.sh`; they do not start it themselves.

## Files
- `health.spec.ts` — `/health.json` answers `{"status":"ok"}` over real HTTP
- `seed.spec.ts` — seed for the Playwright test agents: opens `/`, checks the "Lanes" heading

## Conventions
- File names: `<flow>.spec.ts`. Query by role and visible text.
- Run: `npx playwright test` (prefix `APP_PORT=...` if `init.sh` used another port).
- The healer agent may fix selectors, waits and setup only — never assertions.
- Each IndexedDB-backed test starts from a fresh browser context (Playwright default).
