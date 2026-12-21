# CLAUDE.md — Agent Onboarding

Welcome. This repository is structured for **AI-native development**.

---

## 1. Lifecycle

`/sprint-zero` (set up) → `backlog` (keep the list tidy) → `sprint-plan` (make items
ready: tests and designs first) → `/autopilot` (build) → `/deploy` (open the PR).
State lives in `roadmap/`: `backlog.json`, `sprints/`, `progress.md`.

---

## 2. Follow the Specs

You MUST follow all specifications under `.claude/specs/`.

---

## Project-Specific Instructions

**Product:** Todo App — a single-user, server-rendered to-do list (no sign-in). Domain
terms: `.claude/specs/glossary.md`.

### Stack
- TypeScript on Node `>=22.13 <23`, Hono (`@hono/node-server`), port 3000 (`APP_PORT`)
- SQLite via `node:sqlite`, plain SQL (no ORM); file path from `DATABASE_URL`
- Server-rendered HTML and plain form posts; no client-side framework
- Tools: vitest, ESLint (typescript-eslint strict), Prettier, tsc, Playwright
- Dev environment: Docker Compose (`app` service, hot reload with `tsx watch`)

### Folder map
- `src/` — `index.ts` (start), `app.ts` (Hono app), `config.ts` (`loadConfig()`)
- `src/services/database/` — SQLite connection · `src/services/html/` — HTML escaping, page shell
- `src/components/` — domain features (one folder per glossary term; `tasks/` today)
- `src/test-support/` — vitest-only helpers (not built)
- `tests/` — Playwright e2e tests · `specs/` — Playwright test plans
- `data/` — SQLite file (git-ignored) · `roadmap/` — backlog, sprints, progress log
- `.claude/specs/` — repo rules · `.claude/adrs/` — design decisions · `.claude/agents/` — Playwright test agents

### Commands (run from the repo root)
- Install: `npm ci`
- Test (unit + integration): `npx vitest run`
- Lint: `npx eslint .`
- Type check: `npx tsc --noEmit`
- Format: `npx prettier --check .`
- E2E: `npx playwright test` (after `./init.sh`)


## How to verify
- Start: `./init.sh`
- Unit + integration: `npx vitest run`
- Lint / types: `npx eslint .` · `npx tsc --noEmit`
- E2E (after `./init.sh`): `npx playwright test`
- Status of work: `roadmap/progress.md`, `roadmap/sprints/*/sprint.json`
