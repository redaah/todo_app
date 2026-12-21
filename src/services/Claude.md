# src/services/

Shared, reusable logic with no business rules. Components depend on services, never
the other way round.

## Folders
- `database/` — opens the SQLite connection (`node:sqlite`, plain SQL)
- `html/` — HTML escaping, the shared page shell and the error page

## Conventions
- One folder per service, each with an `index.ts` (public API) and a `Claude.md`
- Services never import from `components/`
