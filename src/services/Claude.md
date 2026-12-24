# src/services/

Shared, reusable code with no business rules. Components depend on services; services
never import components.

## Folders
- `database/` — the IndexedDB database (Dexie): schema and opening

## Conventions
- One folder per service, each with an `index.ts` (public API) and a `Claude.md`.
- Add a service only when two or more components need the same code.
