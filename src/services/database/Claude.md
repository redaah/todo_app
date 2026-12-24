# src/services/database/

Owns the browser database: IndexedDB through Dexie. Everything Lanes saves lives here.

## Files
- `index.ts` — public API (read first): `openLanesDatabase`, `LanesDatabase`, `LANES_DATABASE_NAME`
- `lanes-database.ts` — the Dexie class and its schema versions
- `lanes-database.test.ts` — opens the database in fake IndexedDB

## Dependencies
- `dexie`. Used by `src/main.tsx` (opened at startup) and, later, components.

## Conventions
- Version 1 has no tables. A feature that stores data adds `this.version(n).stores({...})`
  with the next number (never edit an old version) and an upgrade if data must move.
- Components call exported query functions, never `indexedDB` or a Dexie table directly.
- Tests use a unique database name and delete it in `afterEach`.
