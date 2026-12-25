# src/components/columns/

Columns of the open board: add, rename, set a card limit, reorder by drag and drop, delete.
Screen spec: `roadmap/sprints/sprint-001/designs/F2-columns.md`; code design: `roadmap/designs/F2-code-design.md`.

## Files

- `index.ts` — public API: `BoardColumnsView`, `validateColumnName`, `validateColumnCardLimit`
- `column-name-rules.ts` — 1–60 characters after trimming (`COLUMN_NAME_LENGTH`)
- `column-card-limit-rules.ts` — empty = no limit, else digits 1–99 (`CARD_LIMIT_RANGE`)
- `column-card-count.ts` — `formatColumnCardCount` ('3' / '3 / 5', over limit),
  `describeColumnDeletion`, `groupCardsByColumn`
- `board-columns-view.tsx` — live columns + cards; one open form; delete dialog; status
  region; focus after changes; empty state or row
- `board-columns-row.tsx` — drag context with the column move copy, sortable list, add panel
- `use-board-column-order.ts` — shows a dropped order at once, saves, reverts on failure
- `sortable-board-column.tsx` — `<section>` region named by its h3; drag preview copy
- `column-header.tsx`, `column-count-pill.tsx`, `column-actions-menu.tsx` — header parts
- `column-rename-form.tsx`, `column-limit-form.tsx` — inline forms (Enter saves, Escape
  cancels); `COLUMN_SAVE_FAILED_MESSAGE`
- `column-delete-flow.tsx` — `useColumnDeleteFlow`: confirm when the column has cards; a
  second 'Delete' click while one delete runs is ignored
- `add-column-form.tsx`, `columns-empty-state.tsx` — add a column; 'No columns yet'
- CSS: `board-column.module.css`, `column-actions-menu.module.css`,
  `column-forms.module.css`, `board-columns-view.module.css`
- `*.test.ts(x)` — rules and the header count (renders the whole `LanesApp`)

## Dependencies

- `services/database`, `services/drag-and-drop`, `services/dialogs`, `services/results`.
  Never imports other components: `lanes-app.tsx` passes the card list in through
  `renderColumnCards` and wraps the row (inside the drag context) with `wrapColumnsRow`.
- The column body only lays out its child: the card list scrolls, the add-card form stays
  pinned below it.

## Conventions

- Only one rename or limit form is open on the page at a time (state in the view).
- After a rename, limit change or cancel, focus goes to the column's 'Column actions';
  after a delete, to the next column's (else the one before, else the add field).
- The count pill text is exact ('6 / 5'); 'Over limit' is a visually hidden sibling.
