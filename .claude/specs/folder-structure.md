# Folder Structure Specification

All code must follow a consistent, AI-native folder architecture.

## Core Folders

- `src/services/`   — shared reusable logic (database access, file export helpers).
- `src/components/` — domain-specific business logic and UI, one folder per glossary term.
- `public/`         — static files published as-is to the site root (only `health.json`, `CNAME`; no `Claude.md`).
- `tests/`          — Playwright e2e tests (the Playwright config's `testDir`).
- `site-publishing/` — Node-only checks for the published site (public files, Pages workflow).
- `.github/workflows/` — GitHub Actions; `deploy-pages.yml` checks, builds and publishes to Pages.
- `/specs/`         — Playwright test plans, written by the planner test agent (web apps).
- `/.claude/specs/` — the repo's rules (these spec files).

Projects may add more folders, but they must follow the same principles.

## Rules

1. Every folder MUST have a `Claude.md`, except `.claude/agents/` (every `.md` there
   loads as an agent; see `documentation-guidelines.md`) and `.claude/` itself (its
   `CLAUDE.md` covers it; a second `Claude.md` is the same file on case-insensitive disks),
   and `public/` (Vite publishes every file there; `.claude/CLAUDE.md` describes it).
2. Avoid unnecessary nesting: keep paths as short and meaningful as possible.
3. Components must not import other components directly in a tangled way.
   - Prefer services as the shared dependency layer.
4. Related files should be colocated to reduce retrieval “hops” for agents.
5. Every folder with more than one code file has an `index.ts` that re-exports its
   public API (`code-locality.md`).

## Example Layout

Files are named after the domain term and their job, never bare `router`, `service`,
`models` or `types`.

```text
src/
  main.tsx                    # entry: config, database, mount React
  lanes-app.tsx               # root component
  config.ts                   # loadAppConfig()
  global-theme.css            # light / dark custom properties
  services/database/
    index.ts
    lanes-database.ts         # Dexie schema
    lanes-database.test.ts
  components/cards/
    index.ts
    card-tile.tsx
    card-tile.module.css
    card-title-rules.ts
    card-title-rules.test.ts
public/
  health.json                 # dev health check
  CNAME
tests/                        # Playwright e2e
  health.spec.ts
specs/                        # Playwright test plans
.claude/
  CLAUDE.md
  specs/                      # repo rules
```

## Hot Zones

Mark folders under active development in Claude.md files:

```markdown
## Folders
- `components/cards/` — **HOT ZONE**: drag-and-drop in progress
- `services/database/` — stable
```

Hot zones help agents:
- Prioritize where to look for recent changes
- Understand which areas need extra care
- Avoid modifying frozen/stable code unnecessarily

## Dependency Diagram

Include a simple ASCII diagram in `.claude/CLAUDE.md` showing folder dependencies:

```text
┌──────────────────────┐
│ main.tsx / lanes-app │
└──────────────────────┘
           │
           ▼
┌─────────────────┐
│ src/components/ │
└─────────────────┘
           │
           ▼
┌─────────────────┐
│  src/services/  │ ──▶ IndexedDB (Dexie)
└─────────────────┘
```

- Arrows show "depends on" direction.
- Keep diagrams simple; update when structure changes.
