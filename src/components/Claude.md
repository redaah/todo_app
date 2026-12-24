# src/components/

Business logic and UI, one folder per glossary term (`boards/`, `columns/`, `cards/`,
`labels/`, `checklist-items/`). Empty until the first feature lands.

## Conventions
- Each component folder holds its React components, CSS Modules, pure rule functions
  (e.g. `card-title-rules.ts`) and their tests, plus an `index.ts` and a `Claude.md`.
- Rules (limits, overdue, filters) are plain functions, tested without rendering.
- Components depend on `src/services/`; they do not reach into each other's files.
