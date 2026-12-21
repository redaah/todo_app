# Sprint Zero Manifest

## 1. Product Definition

**Name:** Todo App
**Type:** web_app
**Domain:** other: personal productivity
**Description:** A small web page where one person keeps a list of things to do. They open
the page, see their open and finished tasks, type a new task and add it, and tick a task
off when it is done. The list is saved on the server, so it is still there after the app
restarts.
**Target Users:** One person running the app on their own machine who wants a plain,
fast to-do list without an account or sign-in.

### Core Features (MVP)
1. See the task list: the home page lists every task, oldest first, or says there are none yet.
2. Add a task: a form on the home page adds a task with a title; empty titles are refused.
3. Complete a task: a checkbox on each task marks it done; done tasks show struck through.
4. Keep tasks after a restart: tasks are stored in a database file that survives a restart.

### Domain Entities
| Entity | Description | Relationships |
|--------|-------------|---------------|
| Task | One thing to do: title, done flag, created time | none |

### Business Rules
- A task title is 1–200 characters after trimming spaces.
- A done task stays done (no undo in the MVP).
- Tasks are listed oldest first.

### External Integrations
- none

### Constraints
- Server-rendered HTML pages and plain form posts; no client-side framework.
- No sign-in: single user.

### Deployment
- **Target:** local · **Scale:** prototype

### Assumed (not asked)
- none

## 2. Technology Stack

| Layer | Choice | Version |
|-------|--------|---------|
| Language | TypeScript on Node.js | Node 22 |
| Framework | Hono (with @hono/node-server) | current stable major |
| Database | SQLite via `node:sqlite` | 3 |
| Cache | none | - |
| Frontend | none (server-rendered HTML, plain CSS) | - |
| API Style | REST | - |
| Auth | none | - |

**Package manager:** npm
**Data access:** plain SQL via `node:sqlite`
**App port:** 3000
(`APP_PORT`; the Dockerfile, compose file, `init.sh` and Playwright config all read it here)
**Database file:** path from `DATABASE_URL` (dev: `./data/todo-app.db`, container: `/app/data/todo-app.db`)

**Dev tools:** prettier (format), eslint (lint), vitest (tests), tsc (types).
**Infrastructure:** docker, no CI/CD, self-hosted, no monitoring.

### Commands (run in the repo; Verification and "How to verify" use these)
- Install: `npm ci`
- Test (unit + integration): `npx vitest run`
- Lint: `npx eslint .`
- Type check: `npx tsc --noEmit`
- Format: `npx prettier --check .`
- E2E: `npx playwright test`

### Assumed (not asked)
- Package manager: npm (not named in tech-stack-config.md; the phase's command examples use npm)

## 3. Skills Discovered & Installed

### Search Summary
- Sources searched: SkillsMP, Claude Marketplaces, Web
- Categories searched: backend / API (Hono, TypeScript), database (SQLite)
- Candidates found: 8
- Approved & installed: 0 (unattended run: nothing installed)

### Installed Skills
| Skill | Source | Category | Path |
|-------|--------|----------|------|
| none | - | - | - |

### Skipped Candidates
| Skill | Reason |
|-------|--------|
| hono (yusukebe/hono-skill) | not approved (unattended run) |
| hono (pedronauck/skills) | not approved (unattended run) |
| hono (davila7/claude-code-templates) | not approved (unattended run) |
| hono (sickn33/agentic-awesome-skills) | not approved (unattended run) |
| hono (popey/claude-code-skills) | not approved (unattended run) |
| sqlite-database-expert (martinholovsky/claude-skills-generator) | not approved (unattended run); aimed at Tauri desktop apps |
| sqlite-expert (rightnow-ai/openfang) | not approved (unattended run) |
| bun-sqlite (secondsky/claude-skills) | not approved (unattended run); Bun driver, this repo uses node:sqlite |

## 4. Specs Adapted

| Spec | Customizations |
|------|---------------|
| glossary.md | 1 entity from Section 1 (Task) |
| ai-prompts-guidelines.md | deleted: no LLM calls (also removed from index, code-guidelines §6, folder-structure) |
| architecture.md | TypeScript + Hono stack notes; data access: plain SQL via node:sqlite |
| code-guidelines.md | TypeScript: Prettier, ESLint flat config + typescript-eslint strict, strict tsconfig, tsconfig.build.json; examples in TS |
| type-safety.md, design-by-contract.md, code-locality.md | Python examples rewritten in TypeScript |
| testing-guidelines.md | `npx vitest run`; e2e: `npx playwright test` |
| naming-conventions.md | TypeScript; files: kebab-case |
| folder-structure.md | web_app layout (src/services, src/components, tests/, specs/, data/) |
| context-exclusions.md | TypeScript build and cache folders; npm lockfile only |

## 5. Testing & Tools

- **MCP servers:** playwright
- **Tests:** vitest · config: `vitest.config.ts` (only `src/**/*.test.ts`; `tests/**` excluded)
- **Lint / format:** eslint.config.js (typescript-eslint strict) + prettier (`.prettierrc`, `.prettierignore`)
- **Permissions:** 30 exact commands in `.claude/settings.local.json` (git-ignored)

## 6. Docker Environment

- **Base image:** node:22-slim
- **App port:** 3000 · **Health:** `GET /health` (compose healthcheck)
- **Services:** app (SQLite file in `./data/` via the bind mount; no db service)
- **Hot reload:** tsx watch
- **Files:** Dockerfile, docker-compose.yml, .dockerignore, .env.example

## 7. Base Code Scaffold

| Path | Purpose |
|------|---------|
| src/index.ts / src/app.ts | Server start / app with /health |
| src/config.ts | Environment configuration (`loadConfig()`, data folder creation) |
| src/services/database/ | SQLite connection (`openDatabaseConnection`) |
| src/health.test.ts | Health integration test (in-process `app.request`) |
| src/config.test.ts | Config loader unit tests |

- Lockfile: package-lock.json
- Installed majors: hono@5, @hono/node-server@2, typescript@6, @types/node@22, tsx@4, vitest@5, eslint@10, @eslint/js@10, typescript-eslint@8, prettier@3
- Install: PASS · Format: PASS · Lint: PASS · Types: PASS · Tests: PASS (4) · Build: PASS · Health: PASS

## 8. Agent Harness

- `init.sh`: PASS (`docker compose up -d --build --wait --renew-anon-volumes` + health check)
- Sprint guard: snippet printed for the user (no hook in `~/.claude/settings.json` runs `guard-sprint-json.sh`)
- `roadmap/backlog.json`: empty, validate-roadmap PASS; `roadmap/Claude.md` written
- Playwright: agents + chromium (@playwright/test@1); `.mcp.json` servers: playwright, playwright-test
- Shared browser cache: nothing removed
- E2E health and seed tests: tests/health.spec.ts + tests/seed.spec.ts PASS
- Next: `backlog add product-definition.md` (not run: unattended)
- `.prettierignore` also covers `roadmap/` (backlog/sprint JSON is written by scripts and agents)
