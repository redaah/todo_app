# src/components/cards/

Cards in the columns of the open board: add at the end of a column, move by drag and drop
(mouse, touch, keyboard), edit title, description, labels and due date in the card editor.
Screen specs: `roadmap/sprints/sprint-001/designs/F3-cards-drag.md`, `F4-card-editor.md`,
`F9-due-dates-checklists.md`; code designs: `roadmap/designs/F3-code-design.md`,
`F4-code-design.md`, `F9-code-design.md`.

## Files

- `index.ts` — public API: `ColumnCardList` (+ `ColumnCardListProps` type),
  `BoardCardOrderProvider`, `CardEditorProvider`, `CardTileLabelsProvider`,
  `CardTileMetaProvider`, `validateCardTitle`
- `card-title-rules.ts` — 1–120 characters after trimming (`CARD_TITLE_LENGTH_MESSAGE`)
- `card-order-preview.ts` — pure helpers: card ids per column, find a card's place, move it
- `card-drag-state.ts` — `CardDragState`: what one card drag remembers (preview, places,
  one-frame column-change guard for pointer drags); order signature helpers
- `card-drag-announcements.ts` — screen reader sentences for pick up, move, drop, cancel
- `use-board-card-order.ts` — live card order: drag preview across columns, the dropped
  order at once, save with `moveCardToPosition`, revert with "Couldn't save. Try again."
- `board-card-order-context.tsx` — `BoardCardOrderProvider` (registers the `card` drag kind
  and its overlay, hidden move instructions, status region); `useColumnCardsInOrder`
- `column-card-list.tsx` — a column body: scrolling list that is also the card drop zone,
  "No cards yet" box, add-card form pinned below; plain tiles inside a lifted column copy.
  `isCardShown` leaves out cards a board filter hides; `onBlockedCardMove` (set while
  filtering) blocks card moves and hides "No cards yet"
- `sortable-card-tile.tsx` — one draggable card (`role="button"`, `data-card-id`): click or
  Enter opens the editor, Space lifts; the click that ends a mouse drag is ignored. While
  moves are blocked it cannot be lifted and reports each try
- `use-blocked-card-move.ts` — notices blocked tries (mouse past 4px, touch held 200ms,
  Space) and swallows the click that ends a blocked mouse try
- `card-tile-face.tsx` — label row (from `CardTileLabelsProvider`), title (4-line clamp),
  meta row (due date, overdue, checklist progress from `CardTileMetaProvider`, drawn for the
  column the tile is shown in), lifted copy, static tile
- `add-card-form.tsx` — "Add a card" field and "+ Add card" button
- `card-editor-context.tsx` — `CardEditorProvider`: which card is open, hidden "Card saved."
  status, focus back to the tile after every close; `useOpenCardEditor`
- `card-editor-dialog.tsx` — the "Edit card" `<dialog>`: loads card + column name, header
  with "Close"; closes itself if the card is gone
- `card-editor-form.tsx` — Title, Description, the labels section, then the later sections
  (due date, checklist) from `renderEditorSections`; save logic
- `card-editor-footer.tsx` — "Couldn't save. Try again.", "Cancel", "Save"
- `use-card-editor-draft.ts` — unsaved edits, copied from the card once on open
- CSS: `card-tile.module.css`, `column-card-list.module.css`, `card-editor.module.css`
- `*.test.ts(x)` — rules, preview helpers, add form, over-limit moves and card editor
  (title errors, plain text, save failure); they render `LanesApp`

## Dependencies

- `services/database`, `services/dialogs`, `services/drag-and-drop`. Never imports
  `components/columns`, `components/labels` or `components/board-filters`: `lanes-app.tsx`
  passes `ColumnCardList` and `BoardCardOrderProvider` to the columns view, and label chips /
  picker to the cards; `src/board-filter-wiring.tsx` passes the filter to `ColumnCardList`.

## Conventions

- Only column changes are previewed during a drag; moves inside a column are drawn by
  dnd-kit and applied on drop (array-move rules).
- A drop outside every list cancels: the card goes back and nothing is saved.
- A column over its card limit still takes cards; only the count pill warns.
- One save model: "Save" writes title, description, labels and due date together; Cancel,
  Close and Escape write none of those. Checklist changes are the exception: they save right
  away and survive Cancel. A click on the backdrop does nothing.
- Tile description order: labels, due date, overdue, checklist progress, drag instructions.
- The dialog is mounted only while open; one `role="alert"` at a time inside it.
