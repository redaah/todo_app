# src/components/checklists/

A card's checklist: the item rule, the tile's "1 / 3" progress and the editor's "Checklist"
section. Screen spec: `roadmap/sprints/sprint-001/designs/F9-due-dates-checklists.md`; code
design: `roadmap/designs/F9-code-design.md`.

## Files

- `index.ts` — public API: `validateChecklistItemText`, `BoardChecklistProgressProvider`,
  `CardChecklistProgress`, `CardChecklistEditor`
- `checklist-item-rules.ts` — 1–200 characters after trimming (`CHECKLIST_ITEM_LENGTH_MESSAGE`)
- `checklist-progress-text.ts` — tile "1 / 3" (null when no items), editor "1 of 3 done"
- `board-checklist-progress-context.tsx` — one live query for every item on the board plus
  the pending ticks and deletes; tiles and the editor both read it, so they never disagree.
  Draws nothing until the first read is in
- `use-pending-checklist-changes.ts` — ticks and deletes shown before they are saved; a saved
  tick stays until the live rows show it
- `card-checklist-progress.tsx` — tile progress with check-square icon and hidden
  "Checklist: 1 of 3 done." text
- `card-checklist-editor.tsx` — the editor section: header count, hint, rows, "No items yet.",
  save error, focus after delete, scroll to a new row, hidden "Item added." / "Item deleted."
- `checklist-item-row.tsx` — checkbox named by the item text, `Delete item "{text}"` button
- `checklist-add-item-field.tsx` — "Checklist item" field and "Add item"; Enter adds and never
  saves the card; length error keeps the typed text
- `use-checklist-item-writes.ts` — add, tick and delete save at once; ticks and deletes show
  first (editor and tile) and are undone if the write fails ("Couldn't save. Try again.")
- CSS: `checklists.module.css` (tile progress, section, add field), `checklist-item-row.module.css`
- `*.test.ts(x)` — rule, progress text, editor, delete progress, save failure

## Dependencies

- `services/database`, `services/results`. Never imports other component folders:
  `lanes-app.tsx` passes the progress to the tiles and the section to the card editor.

## Conventions

- Checklist changes save right away; the editor's Cancel does not undo them.
- No item renaming or reordering; positions run 0..n-1 per card (the queries renumber).
- One `role="alert"` at a time: the length error or the save error.
