# src/components/

Business logic and UI, one folder per glossary term (`boards/`, `columns/`, `cards/`,
`labels/`, `due-dates/`, `checklists/`, `board-filters/`, `backups/`).

## Folders

- `boards/` — create, rename, switch and delete boards; the sample board; the top bar
- `columns/` — the open board's columns: add, rename, card limit, reorder, delete
- `cards/` — cards in a column: add at the end, move by drag and drop (mouse, touch, keyboard),
  edit title, description, labels and due date in the card editor dialog
- `labels/` — the open board's labels: create, attach in the card editor, chips on tiles
- `due-dates/` — the overdue rule, due date labels, the editor's "Due date" field and the
  tile's date and "Overdue" badge
- `checklists/` — the item rule, the editor's "Checklist" section (saves at once) and the
  tile's "done / total" progress
- `board-filters/` — the board filter: the filter rule, the "Filter cards" bar (search,
  label, due state, count, "Clear filters"), the "No cards match" banner and the hint shown
  when a card move is blocked
- `backups/` — export every board to a Lanes export JSON file and import one back (checks
  the file, asks before replacing, writes in one transaction); the top bar's Export/Import
  buttons and the backup message bar

## Conventions

- Each component folder holds its React components, CSS Modules, pure rule functions
  (e.g. `card-title-rules.ts`) and their tests, plus an `index.ts` and a `Claude.md`.
- Rules (limits, overdue, filters) are plain functions, tested without rendering.
- Components depend on `src/services/`; they do not reach into each other's files.
  `src/lanes-app.tsx` joins them with render props (e.g. label chips and picker into cards,
  the tile meta row and the editor's due date and checklist sections); `src/lanes-export-rules.ts`
  hands other components' validators to `backups/`.
