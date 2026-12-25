# src/services/

Shared, reusable code with no business rules. Components depend on services; services
never import components.

## Folders

- `database/` — the IndexedDB database (Dexie): schema, row types, queries, live-query hook
- `drag-and-drop/` — dnd-kit wrapper: `BoardDragContext`, sortable items, screen reader
  announcements, drag monitor
- `dialogs/` — native `<dialog>` helpers: `ConfirmDialog`, `useModalDialog`, shell styles
- `file-transfer/` — browser file helpers: `readFileAsText`, `downloadTextFile`
- `local-dates/` — calendar days as local 'YYYY-MM-DD' strings
- `results/` — `Result<T>` and `AppError` returned by rule checks

## Conventions

- One folder per service, each with an `index.ts` (public API) and a `Claude.md`.
- Add a service only when two or more components need the same code.
