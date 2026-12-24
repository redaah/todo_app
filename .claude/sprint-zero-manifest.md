# Sprint Zero Manifest

## 1. Product Definition

**Name:** Lanes
**Type:** web_app
**Domain:** saas
**Description:** Lanes is a kanban board: columns of cards, dragged between and within columns, with card limits per column, labels, due dates, checklists, and search and filters. Everything runs in the browser and is saved on the device (offline, no account). A first visit shows a sample board.
**Target Users:** a person or small team lead who wants a fast, good-looking board without signing up.

### Core Features (MVP)
1. Boards: create, rename, switch between and delete boards; a first visit opens a sample board.
2. Columns with work limits: add, rename, reorder (drag) and delete columns; optional card limit per column with a clear warning when exceeded.
3. Cards and drag-and-drop: add cards, drag within and between columns (mouse, touch, keyboard); edit title, description, labels, due date and checklist.
4. Search and filters: filter by text, label and due state (overdue, due this week, no date), with a count of matching cards.
5. Saved on this device, with backup: boards survive reloads; export all boards to JSON and import them back.

### Domain Entities
| Entity | Description | Relationships |
|--------|-------------|---------------|
| Board | A named set of columns | has_many Column, has_many Label |
| Column | A stage of work on a board, with an optional card limit | belongs_to Board, has_many Card (ordered) |
| Card | One piece of work | belongs_to Column, has_many ChecklistItem, has_many Label |
| Label | A named colour used to tag cards on one board | belongs_to Board |
| ChecklistItem | One step inside a card, done or not done | belongs_to Card (ordered) |

### Business Rules
- Card title required: 1–120 characters after trimming; blank title refused with a message, nothing saved.
- Board name and column name required: 1–60 characters after trimming.
- Column card limit is empty (no limit) or a whole number 1–99.
- Over-limit column header shows a warning with the count (e.g. "6 / 5"); moving a card into a full column is still allowed.
- Card order within a column is kept exactly across reloads.
- A card is overdue when its due date is before today (local time) and it is not in the board's last column; overdue cards are visibly marked.
- Deleting a column with cards asks for confirmation; deleting a board always asks.
- A card shows checklist progress as "done / total" when it has checklist items.
- User text is always shown as plain text, never run as HTML.
- Importing a file that is not a valid Lanes export is refused with a message; existing boards unchanged.
- Filters only hide cards; they never change or reorder data.

### Constraints
- No server and no account: all data stays in the visitor's browser.
- Must work on a 360px-wide phone screen and on desktop.
- Drag-and-drop must also work with the keyboard.
- Light and dark appearance, following the system setting.
- Out of scope for MVP: sharing, sign-in, attachments, comments, undo history.

### External Integrations
- none

### Deployment
- **Target:** static hosting (GitHub Pages at https://todo.vaqcorp.com/), built by GitHub Actions · **Scale:** prototype

### Assumed (not asked)
- none (the brief answered every question)

## 2. Technology Stack

| Layer | Choice | Version |
|-------|--------|---------|
| Language | TypeScript | Node 22 (tooling only) |
| Framework | none (static single-page app) | - |
| Database | IndexedDB in the browser, via Dexie | Dexie 4 |
| Cache | none | - |
| Frontend | React + Vite, CSS Modules, @dnd-kit | React 19, Vite 8 |
| API Style | none (no server API) | - |
| Auth | none | - |

**Package manager:** npm
**Data access:** Dexie (IndexedDB wrapper), kept in `src/services/database/`
**App port:** 5173 (`APP_PORT`; the Dockerfile, compose file, `init.sh` and Playwright config all read it here)
**Health check:** static `public/health.json` (`{"status":"ok"}`) at `http://localhost:5173/health.json`

### Commands (run in the repo; Verification and "How to verify" use these)
- Install: `npm ci`
- Test (unit + integration): `npm --prefix <repo> run test` (vitest run)
- Lint: `npm --prefix <repo> run lint` (eslint .)
- Type check: `npm --prefix <repo> run typecheck` (tsc --noEmit)
- Format: `npm --prefix <repo> run format:check` (prettier --check .)
- E2E: `env -C <repo> npx playwright test`

### Assumed (not asked)
- Versions of React / Vite / Dexie: the current stable major (brief named none); exact majors recorded in Section 7.

## 3. Skills Discovered & Installed

- skipped: unattended run, no third-party downloads (no search run; 0 candidates, 0 installed)

## 4. Specs Adapted

| Spec | Customizations |
|------|---------------|
| glossary.md | 5 entities from Section 1 (Board, Column, Card, Label, ChecklistItem) |
| ai-prompts-guidelines.md | deleted: no LLM calls (index line, Prompt Rules section and `/prompts/` removed) |
| architecture.md | browser-only React + Vite stack notes; data access: Dexie (IndexedDB) in `src/services/database/`; health = static `public/health.json` |
| code-guidelines.md | TypeScript: Prettier, ESLint flat config + typescript-eslint strict + react-hooks, strict tsconfig, CSS Modules, no `dangerouslySetInnerHTML` |
| code-locality.md, type-safety.md, design-by-contract.md | Python examples rewritten in TypeScript |
| testing-guidelines.md | `npm run test` (vitest + RTL + fake-indexeddb); e2e: `npx playwright test` |
| naming-conventions.md | TypeScript + React; files: kebab-case |
| folder-structure.md | web_app (browser-only SPA) layout with `public/`, `tests/`, `specs/` |
| context-exclusions.md | TypeScript build and cache folders; removed `data/`, non-npm lock files, `build/` |

## 5. Testing & Tools

- **MCP servers:** playwright
- **Tests:** vitest (jsdom, React Testing Library, fake-indexeddb) · config: `vitest.config.ts` (setup: `src/test-setup.ts`)
- **Lint / format:** `eslint.config.js` (typescript-eslint strict + react-hooks; bans `dangerouslySetInnerHTML`) + prettier (`.prettierrc`, `.prettierignore`)
- **Permissions:** 33 exact commands in `.claude/settings.local.json` (git-ignored)
- **.gitignore:** removed the `data/*` lines (no embedded database file: IndexedDB lives in the browser)

## 6. Docker Environment

- **Base image:** node:22-slim
- **App port:** 5173 · **Health:** `GET /health.json` (static `public/health.json`; compose healthcheck). Adapted: no server, so no `/health` route.
- **Services:** app (Vite dev server only; no database service — IndexedDB is in the browser)
- **Hot reload:** Vite dev server (`vite --host 0.0.0.0`)
- **Files:** Dockerfile, docker-compose.yml, .dockerignore, .env.example (`APP_ENV`, `APP_PORT` only)
- **Adapted:** compose maps host port `${APP_PORT:-5173}` to container 5173 (another project's container holds `127.0.0.1:5173` here). Default is still 5173.

## 7. Base Code Scaffold

| Path | Purpose |
|------|---------|
| `index.html` / `src/main.tsx` | Page shell / entry: opens the database, mounts the app |
| `src/lanes-app.tsx` | Root component (`LanesApp`) |
| `public/health.json` | Health check (static; replaces a `/health` route — no server) |
| `src/config.ts` | `loadAppConfig()`: `APP_ENV`, `APP_PORT` (used by `vite.config.ts`) |
| `src/services/database/lanes-database.ts` | Dexie database, opened at startup |
| `src/health.test.ts` | Health integration test (reads `public/health.json`; no in-process server exists) |
| `src/lanes-app.test.tsx`, `src/services/database/lanes-database.test.ts`, `src/config.test.ts` | Pattern tests |

- Lockfile: package-lock.json
- Installed majors: react/react-dom 19, dexie 4, @dnd-kit core 6 / sortable 10 / utilities 3,
  vite 8, typescript 6, vitest 5, jsdom 29, @testing-library/react 16, fake-indexeddb 6,
  eslint 10, typescript-eslint 8, eslint-plugin-react-hooks 7, prettier 3, @types/node 22,
  @playwright/test (Section 8)
- Install: PASS · Format: PASS · Lint: PASS · Types: PASS · Tests: PASS (7) · Build: PASS · Health: PASS
- Smoke test note: host `npm run dev` answered `/health.json` on the LAN address (`localhost:5173` here reaches another project's container).

## 8. Agent Harness

- `init.sh`: PASS (`docker compose up -d --build --wait --renew-anon-volumes` + `curl /health.json`), run as `APP_PORT=5174 ./init.sh` on this machine (5173 held by another project's container)
- Sprint guard: wired (`~/.claude/settings.json` runs `guard-sprint-json.sh`)
- `roadmap/backlog.json`: empty, validate-roadmap PASS; `roadmap/Claude.md` written
- Playwright: agents + chromium; `.mcp.json` servers: playwright, playwright-test
- Shared browser cache: nothing removed
- E2E health and seed tests: tests/health.spec.ts + tests/seed.spec.ts PASS
- Adapted: the seed opens `/` and checks the "Lanes" heading (the app has a start page). `specs/README.md` from `init-agents` replaced by `specs/Claude.md`.
- Next: `backlog add product-definition.md`
- Not covered by sprint-zero: the GitHub Actions workflow that publishes `dist/` to GitHub Pages (add it as a backlog item).
