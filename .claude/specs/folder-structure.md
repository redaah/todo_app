# Folder Structure Specification

All code must follow a consistent, AI-native folder architecture.

## Core Folders

- `src/services/`   — shared reusable logic (database, config helpers).
- `src/components/` — domain-specific business logic, one folder per glossary term.
- `tests/`          — Playwright e2e tests (`testDir` in `playwright.config.ts`).
- `/specs/`         — Playwright test plans, written by the planner test agent (web apps).
- `/.claude/specs/` — the repo's rules (these spec files).
- `data/`           — the SQLite database file (git-ignored except `data/Claude.md`).
- `src/browser/`    — runs the same app in a visitor's browser, for the GitHub Pages site.
- `docs/`           — the GitHub Pages site: built browser app (`npm run build:browser`) and demo page.
- `roadmap/`        — backlog, sprints and the progress log.

Projects may add more folders, but they must follow the same principles.

## Rules

1. Every folder MUST have a `Claude.md`, except `.claude/agents/` (every `.md` there
   loads as an agent; see `documentation-guidelines.md`) and `.claude/` itself (its
   `CLAUDE.md` covers it; a second `Claude.md` is the same file on case-insensitive disks).
2. Avoid unnecessary nesting: keep paths as short and meaningful as possible.
3. Components must not import other components directly in a tangled way.
   - Prefer services as the shared dependency layer.
4. Related files should be colocated to reduce retrieval “hops” for agents.
5. Files inside a component are named after the domain term and their job
   (`task-routes.ts`, `task-queries.ts`), never bare `router.ts` / `service.ts`.
6. Every folder with more than one code file has an `index.ts` that re-exports its
   public API (`code-locality.md`).

## Example Layout (TypeScript + Hono)

```text
root/
  src/
    Claude.md
    index.ts                 # starts the server
    app.ts                   # builds the Hono app, mounts routes
    config.ts                # loadConfig()
    health.test.ts           # in-process health integration test
    services/
      Claude.md
      database/
        Claude.md
        index.ts
        database-connection.ts
    components/
      Claude.md
      tasks/
        Claude.md
        index.ts
        task-routes.ts
        task-queries.ts
        task-routes.test.ts
  tests/                     # Playwright e2e
    Claude.md
  specs/                     # Playwright test plans
    Claude.md
  data/                      # SQLite file (git-ignored)
    Claude.md
  .claude/
    CLAUDE.md
    specs/                   # repo rules
      Claude.md
```

## Hot Zones

Mark folders under active development in CLAUDE.md files:

```markdown
## Folders
- `src/components/tasks/` — **HOT ZONE**: task list work in progress
- `src/services/database/` — stable
```

Hot zones help agents:
- Prioritize where to look for recent changes
- Understand which areas need extra care
- Avoid modifying frozen/stable code unnecessarily

## Dependency Diagram

Include a simple ASCII diagram in root CLAUDE.md showing folder dependencies:

```text
┌──────────────────────┐
│ src/app.ts (routes)  │
└──────────────────────┘
           │
           ▼
┌──────────────────────┐
│ src/components/      │
└──────────────────────┘
           │
           ▼
┌──────────────────────┐
│ src/services/        │
└──────────────────────┘
```

- Arrows show "depends on" direction.
- Keep diagrams simple; update when structure changes.
