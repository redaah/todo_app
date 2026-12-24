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

- **Entry point:** `public/health.json` (static file served at `GET /health.json`; no server)
- **Code index:**
  - `vite.config.ts:defineConfig` (dev server on `APP_PORT`, serves `public/`)
  - `src/config.ts:loadAppConfig`
  - `public/health.json`
- **Integration test:** `src/health.test.ts`
- **E2E test:** `tests/health.spec.ts`
- **Notes:** used by the compose healthcheck and `init.sh`.

## Flow — Open the app

- **Entry point:** `index.html` → `src/main.tsx:startLanesApp` (page `/`)
- **Code index:**
  - `src/main.tsx:startLanesApp`
  - `src/services/database/lanes-database.ts:openLanesDatabase`
  - `src/lanes-app.tsx:LanesApp`
- **Integration test:** `src/lanes-app.test.tsx`, `src/services/database/lanes-database.test.ts`
- **E2E test:** `tests/seed.spec.ts`
