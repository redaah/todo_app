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

**Lanes** — a browser-only kanban board (boards, columns with card limits, cards with
labels / due dates / checklists, drag-and-drop, filters, JSON export/import). No server,
no account: data lives in IndexedDB. Product brief: `product-definition.md`; stack brief:
`tech-stack-config.md`; setup record: `.claude/sprint-zero-manifest.md`.

### Stack
- TypeScript (strict), React 19, Vite 8, CSS Modules + theme custom properties
- IndexedDB via Dexie 4 (`src/services/database/`); drag-and-drop via `@dnd-kit`
- vitest + React Testing Library + fake-indexeddb; Playwright for e2e
- Dev server in Docker (node:22-slim) on port 5173; health = static `/health.json`
- Production: static `dist/` for GitHub Pages (base `/`, `public/CNAME` = todo.vaqcorp.com),
  published by `.github/workflows/deploy-pages.yml` on every push to `main`

### Folder map
```text
index.html            # page shell, loads src/main.tsx
src/                  # app code (Claude.md inside)
  main.tsx            # entry: open database, mount LanesApp
  lanes-app.tsx       # root component
  config.ts           # loadAppConfig (APP_ENV, APP_PORT)
  services/database/  # Dexie database
  components/         # one folder per glossary term (empty until features land)
public/               # published as-is to the site root: health.json, CNAME only (no notes here)
site-publishing/      # public-files check, build guard, Pages workflow check (Claude.md inside)
.github/workflows/    # deploy-pages.yml: check, build, publish to GitHub Pages (Claude.md inside)
tests/                # Playwright e2e tests
specs/                # Playwright test plans (planner agent)
roadmap/              # backlog, sprints, progress log
```

```text
main.tsx / lanes-app ──▶ src/components/ ──▶ src/services/ ──▶ IndexedDB (Dexie)
```

### Commands (from the repo root, one per call)
- Install: `npm ci`
- Test: `npm run test` · Lint: `npm run lint` · Types: `npm run typecheck`
- Format: `npm run format:check` (write: `npm run format`)
- Build: `npm run build`
- E2E: `npx playwright test` (after `./init.sh`)
- Port 5173 busy on your machine? Prefix with `APP_PORT=5174` for `./init.sh` and Playwright.

## How to verify
- Start: `./init.sh`
- Unit + integration: `npm run test`
- Lint / types: `npm run lint` · `npm run typecheck`
- E2E (after `./init.sh`): `npx playwright test`
- Status of work: `roadmap/progress.md`, `roadmap/sprints/*/sprint.json`
