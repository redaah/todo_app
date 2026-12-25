# Architecture Specification

This repo is built for **AI-native development**: agents must be able to find,
understand and change code without loading the whole repo. The main rule is a clear
split between **services** and **components**.

## 1. Services (Shared Logic)

Reusable, cross-cutting code that several components use.

**Examples**
- database access helpers (connection, queries, migrations)
- configuration loading
- file / JSON utilities
- formatting, validation, parsing
- clients for outside APIs

**Constraints**
- No business rules in services.
- Services expose small, composable functions.
- Each service gets its own folder with a `Claude.md` documenting:
  purpose, public surface (exports), dependencies, conventions.

## 2. Components (Business Logic)

Feature modules that hold the product's domain rules, one per domain concern
(name them after glossary terms, e.g. `components/todo-items/`).

**Constraints**
- One component = one domain responsibility.
- Co-locate tests and docs with the component.
- Components depend on services, never the other way round.
- Components do not reach into each other's internals; share through services.

## 3. Dependency Direction

```text
entry point (routes, CLI) → components → services → outside world (db, APIs)
```

Arrows point from caller to callee. A reverse arrow is a bug.

## 4. Stack Notes

Lanes is a **browser-only** React + Vite + TypeScript single-page app. There is no
server and no API: the "entry point" in the dependency arrow above is the React tree.

- **Entry:** `src/main.tsx` loads config, opens the database and mounts `LanesApp`
  (`src/lanes-app.tsx`). Screens are React components; there is no router yet.
- **Components:** one folder per glossary term under `src/components/`
  (`components/cards/`, `components/columns/`, ...). Each holds its React components,
  its CSS Module, its pure rule functions (`card-title-rules.ts`) and their tests.
- **Data access:** IndexedDB through **Dexie**, kept in `src/services/database/`.
  The Dexie schema (tables and indexes) is declared once in `lanes-database.ts`;
  components call small query functions exported from `services/database/index.ts`,
  never `indexedDB` directly. Schema changes add a new `version(n)` with an upgrade.
- **Drag and drop:** `@dnd-kit` (core + sortable) with mouse, touch and keyboard sensors.
- **Styling:** CSS Modules plus theme custom properties in `src/global-theme.css`.
- **Health check:** no server, so the dev container's health is the static file
  `public/health.json` (`{"status":"ok"}`), served at `/health.json` by Vite.
- **Production:** `npm run build` writes static files to `dist/` for GitHub Pages
  (base path `/`, `public/CNAME` = todo.vaqcorp.com).

## 5. AI-Native Design Rules

- Small files (100–150 lines max, including docs).
- Descriptive naming (context in the name, see `naming-conventions.md`).
- Context-first documentation (short, structured, machine-readable).
- Split code on function / class / module boundaries.
- Navigation via folder `Claude.md` files, `glossary.md` and `e2e-flows.md`.
- "Small-to-big" reading: agents load summaries first, full files only if needed.

## 6. Required Documentation

Every folder (except `.claude/agents/`, `.claude/` itself, which its `CLAUDE.md`
covers, and `public/`, whose every file is published, so `.claude/CLAUDE.md` describes it)
MUST contain a `Claude.md` describing:
- its purpose
- its subfolders and important files
- dependencies and interactions
- local conventions and notes for agents
