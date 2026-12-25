# F4: Edit card title, description and labels (code design)

Written by code-architect during sprint-plan (sprint 001), saved in short form. Builds on the F1, F2 and F3 code
designs and their "Reconciled" sections (none built yet). Screen spec: `F4-card-editor.md`. The "Reconciled with the
screen spec" section at the end overrides anything above it.

## Approach
- **Modal native `<dialog>`** (focus trap, Escape, top layer for free; F1's `ConfirmDialog` and jsdom polyfill work
  the same way). At widths under 480px it fills the screen.
- **Opening**: `CardEditorProvider` holds `openCardId`; `lanes-app.tsx` renders it around `BoardColumnsView`, keyed
  by board id. The tile calls `openCardEditor(card.id)` on click, and on Enter keydown only when not dragging (while a
  card is lifted Enter still drops it, F3; Space alone lifts a card). A `justDragged` flag set on card drag end
  swallows the next click and clears on the next `pointerdown` or a 0ms timeout (no timestamps: e2e clocks are fixed).
- **Focus**: open → Title field, caret at the end. Every close → back to tile `[data-card-id="{id}"]`, found again by
  id and focused explicitly after close (the browser's own restore may hit a detached node).
- **Draft**: `useCardEditorDraft(card)` copies `{title, description, labelIds}` once when the card first loads; live
  updates never overwrite typing. Save: `validateCardTitle` (F3) → on error alert under Title + `aria-invalid`, stays
  open, writes nothing; else `updateCardDetails`, announce "Card saved.", close. A ref guard ignores a second
  submit while a save runs. The status and save-error regions live in `CardEditorProvider`, outside the dialog. Database failure → "Couldn't save. Try again.", stays open. Escape, Cancel, Close write nothing.
- **Labels belong to the board**: creating one saves it to the board at once but does not attach it (AC-4 "creates
  … attaches it"); Cancel keeps the new label on the board, off the card. Attach/detach only change the draft.
- **One live label list**: `BoardLabelsProvider` (`readBoardLabels`) sits above `BoardColumnsView`, so tiles, the F3
  drag overlay and the editor read the same list, sorted by name ignoring case.
- **No component-to-component imports**: `lanes-app.tsx` composes them. `ColumnCardList` takes
  `renderCardLabels(labelIds, textId)` (tile and overlay); `CardEditorProvider` takes
  `renderLabelPicker(selectedIds, onToggle)`. Every editor button other than Save is `type="button"`.
- **Plain text only**: React text nodes, never `dangerouslySetInnerHTML`; icons are inline `<svg>`; no `b`, `i` or
  `img` element in the board area or the editor (AC-3).
- **F9 slots**: `CardEditorSections` area after Labels and before the footer (due date, then checklist).
  `CardDetailsChanges` gains `dueDate` in F9. The form stays ≤ ~100 lines so F9 adds without a split.
- No new npm package.

## Files
Create `src/components/labels/`: `label-name-rules.ts`, `label-colour-names.ts`, `board-labels-context.tsx`,
`card-label-chips.tsx`, `card-label-picker.tsx`, `new-label-fields.tsx`, `label-chips.module.css`,
`label-picker.module.css`, `index.ts`, `Claude.md`.
Create `src/components/cards/`: `card-editor-context.tsx`, `card-editor-dialog.tsx`, `card-editor-form.tsx`,
`use-card-editor-draft.ts`, `card-editor-footer.tsx`, `card-editor.module.css`. Create `src/services/database/label-queries.ts`,
`card-details-queries.ts`.
Modify: `components/cards/sortable-card-tile.tsx` (click, Enter, `data-card-id`, `aria-haspopup="dialog"`,
`aria-describedby` + label text id), `card-tile-face.tsx` (label row), `card-tile.module.css`, `cards/index.ts`,
`cards/Claude.md`; `services/database/index.ts`, `Claude.md`; `src/lanes-app.tsx`; `.claude/specs/glossary.md`
(Label invariants: name 1–30 trimmed, unique per board ignoring case, six fixed colours; term "Card editor");
`.claude/specs/e2e-flows.md`; `src/components/Claude.md`.

## Interfaces
```ts
// components/labels
export const MAX_LABEL_NAME_LENGTH = 30
export const LABEL_NAME_LENGTH_MESSAGE = 'Label name must be 1–30 characters'          // en dash
export const LABEL_NAME_TAKEN_MESSAGE = 'A label with this name already exists'
/** Trims; compares with toLowerCase(). Codes 'LABEL_NAME_LENGTH' | 'LABEL_NAME_TAKEN'. */
export function validateLabelName(rawName: string, boardLabels: readonly Pick<Label, 'id' | 'name'>[]): Result<string>
export const LABEL_COLOUR_NAMES: Record<LabelColour, string>   // red → 'Red' … purple → 'Purple'
export function BoardLabelsProvider(props: { boardId: string; children: ReactNode }): ReactNode
export function useBoardLabels(): { boardId: string; labels: Label[] }   // [] while loading; throws without provider
export function CardLabelChips(props: { labelIds: readonly string[]; textId: string }): ReactNode
  // null if none; chip = name text, bg var(--label-{colour}-bg), text var(--label-{colour}-text),
  // data-label-colour; hidden span#textId "Labels: Urgent, Docs" for the tile's aria-describedby
export function CardLabelPicker(props: { selectedLabelIds: readonly string[]; onToggleLabel(labelId: string): void }): ReactNode
// components/cards
export function CardEditorProvider(props: { renderLabelPicker(selectedIds: readonly string[], onToggle: (id: string) => void): ReactNode; children: ReactNode }): ReactNode
export function useOpenCardEditor(): (cardId: string) => void
export type CardDetailsChanges = Pick<Card, 'title' | 'description' | 'labelIds'>    // F9 adds 'dueDate'
export function useCardEditorDraft(card: Card | undefined): { draft: CardDetailsChanges; updateDraft(patch: Partial<CardDetailsChanges>): void; toggleLabel(labelId: string): void }
// services/database
export function readBoardLabels(db: LanesDatabase, boardId: string): Promise<Label[]>  // name order, case ignored
/** Pre: name passed validateLabelName. One rw transaction re-checks the name (other tabs): throws
 *  LABEL_NAME_TAKEN_MESSAGE. 'Board not found'. */
export function createBoardLabel(db: LanesDatabase, boardId: string, name: string, colour: LabelColour): Promise<Label>
/** Card plus its column name, for the subline "In column {name}". */
export function readCardEditorContext(db: LanesDatabase, cardId: string): Promise<{ card: Card; columnName: string } | null>
/** Pre: title passed validateCardTitle. One rw transaction (cards, labels). 'Card not found';
 *  'Label is not on this card\'s board'. Post: description stored exactly as typed; labelIds deduplicated. */
export function updateCardDetails(db: LanesDatabase, cardId: string, changes: CardDetailsChanges): Promise<void>
```
`lanes-app.tsx`: `renderOpenBoard={(board) => <BoardLabelsProvider key={board.id} boardId={board.id}>
<CardEditorProvider renderLabelPicker={…CardLabelPicker…}><BoardColumnsView …F3 props, ColumnCardList gets
renderCardLabels={…CardLabelChips…} /></CardEditorProvider></BoardLabelsProvider>}`. The key remounts both.

## Tests to write
| AC | Kind | File |
|---|---|---|
| AC-1 | e2e | `tests/card-editor-edit.spec.ts` (click → edit → Save → tile text; reload; Enter on focused tile; fields hold new values; edit + Escape → dialog gone, tile and DB unchanged, focus on tile) |
| AC-2 | integration | `src/components/cards/card-editor-title-errors.test.tsx` ('', '   ', 121 padded; exact alert; dialog open; `db.cards.get` deep-equal; tile keeps old title) |
| AC-3 | integration | `src/components/cards/card-editor-plain-text.test.tsx` (literal text; `toHaveValue` exact; `querySelector('b, img, i')` null in `main` and the dialog) |
| AC-4 | e2e | `tests/card-labels-attach.spec.ts` (board 'Columns test', assert no 'Urgent' first; create Urgent/Red, tick, Save, reload; chip with the red label colour; untick, Save, reload; no chip; checkbox 'Urgent' still offered) |
| AC-5 | integration | `src/components/labels/board-labels-scope.test.tsx` |
| AC-6 | unit | `src/components/labels/label-name-rules.test.ts` |
| support | integration | `src/services/database/label-queries.test.ts`, `card-details-queries.test.ts`; Enter in "Label name" leaves the card row unchanged |
Earlier tests to keep green: F3 `cards-move-*.spec.ts` (Space lifts, Enter drops without opening the editor),
`add-card-form.test.tsx`, `card-move-over-limit.test.tsx`; F2 `columns-*.spec.ts`, `column-card-count.test.tsx`; F1
`start-lanes-session.test.tsx`, `boards-*.spec.ts`, `lanes-app.test.tsx`, `tests/seed.spec.ts`. Tile name stays the title.

## Test setup choices
- Vitest: F1's per-test database; write rows + `openBoardId` with Dexie, then render `<LanesApp database={db} />`;
  `fireEvent`, `findBy…`/`waitFor`; switch boards with `fireEvent.change` on combobox 'Board'; F1 dialog polyfill.
- E2e: fixed clock `2026-03-10T12:00:00`, `goto('/')`, wait h2 'Product launch', seed with F2's
  `buildColumnBoardRows` + `putLanesRows`, `page.reload()`, pick 'Columns test'. `test.use({ colorScheme: 'light' })`
  for AC-4 colour (compare with the computed value of `--label-red-bg`). Tile `getByRole('button', { name, exact:
  true })`; scope editor controls to `getByRole('dialog')`; en dash; app on `APP_PORT=5174`; never restart Docker.

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | Label name rule and colour names | components/labels/label-name-rules.ts, label-colour-names.ts | S |
| T2 | Label queries and card details save | services/database/label-queries.ts, card-details-queries.ts, index.ts, Claude.md | M |
| T3 | Board labels provider and tile chips | labels/board-labels-context.tsx, card-label-chips.tsx, label-chips.module.css | S |
| T4 | Label picker with new-label fields | labels/card-label-picker.tsx, new-label-fields.tsx, label-picker.module.css, index.ts, Claude.md | M |
| T5 | Card editor provider, dialog, draft hook | cards/card-editor-context.tsx, card-editor-dialog.tsx, use-card-editor-draft.ts, card-editor.module.css | M |
| T6 | Card editor form and footer: fields, errors, save guard, F9 sections area | cards/card-editor-form.tsx, card-editor-footer.tsx | M |
| T7 | Tile opens editor; label row and description | cards/sortable-card-tile.tsx, card-tile-face.tsx, card-tile.module.css, cards/index.ts, cards/Claude.md | S |
| T8 | Wire providers into the app | src/lanes-app.tsx | S |
| T9 | Docs: glossary, e2e flows, folder notes | .claude/specs/glossary.md, .claude/specs/e2e-flows.md, src/components/Claude.md | S |

## Reconciled with the screen spec (overrides the above)
- Dropped from the first draft: label rename, recolour and delete (no criterion asks; spec leaves them out) — no
  `updateBoardLabel`, `deleteBoardLabel` or label edit row. No card delete.
- Dialog heading "Edit card" (its accessible name), subline "In column {column name}", 640px wide; Close icon
  button `aria-label`/`title` "Close"; clicking the backdrop does nothing.
- Fields "Title", "Description" (placeholder "Add more detail"); group "Labels": one chip-style checkbox per label,
  named by the label name, ticked state + thicker border (colour never the only signal); empty: "No labels on this
  board yet. Create one below."
- Group "New label" (not a nested form): field "Label name", radio group "Colour" with six radios named "Red" …
  "Purple" (default Red), button "Create label"; Enter in "Label name" creates the label, never saves the card;
  focus then moves to the new label's checkbox.
- Footer "Cancel", primary "Save"; hidden status "Card saved."; tile hidden text "Labels: {names, comma-separated}".
- Keyboard order: Close → Title → Description → label checkboxes → Label name → Colour → Create label → [F9 due
  date] → [F9 checklist] → Cancel → Save.
- Assumed (unattended): modal dialog; new label not auto-attached; description has no length limit.

## Second opinion (haiku fallback; opencode models rate-limited)
Applied: no cards → labels import (render props from `lanes-app.tsx`); `type="button"` on non-save buttons and
Enter in "Label name" creates only; Space alone lifts a card (F3); drag-end flag instead of a 150ms timestamp;
`readCardEditorContext` for the column name; status regions in the provider; dead label-id filter removed; name
re-checked inside the create transaction; both providers remount on board change; AC-4 asserts no 'Urgent' first;
double-submit guard; explicit focus on close; footer split out. Rejected: renaming to the spec's `LabelChip` /
`CreateLabelForm` (the spec's component names are informal; code names here win); merging `card-details-queries.ts`
into `card-queries.ts` (keeps both under 150 lines). Checked, no issue: test isolation.
