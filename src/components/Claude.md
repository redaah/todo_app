# src/components/

Domain features, one folder per glossary term (`.claude/specs/glossary.md`).

## Folders
- `tasks/` — the Task component: table schema, task SQL, the task list page and its
  routes (mounted in `src/app.ts`). See `tasks/Claude.md`

## Layout of a component
- `index.ts` — public API of the component
- `<term>-routes.ts` — Hono routes, mounted in `src/app.ts`
- `<term>-queries.ts` — plain SQL for the component's own tables
- `*.test.ts` — unit tests and in-process integration tests (`app.request`) next to the code

## Conventions
- Components own their SQL; `services/database/` only opens the connection
- Components depend on `services/`, never on each other's internals
- Each component folder gets its own `Claude.md`
