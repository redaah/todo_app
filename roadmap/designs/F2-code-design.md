# F2: Columns with work limits (code design)

By code-architect in sprint-plan (sprint 001), short form. Builds on `F1-code-design.md`. Screen spec `F2-columns.md`;
the "Reconciled" section at the end overrides copy and controls above it.

## Approach
- Pure rules in `components/columns/`: `validateColumnName`, `validateColumnCardLimit` (F1's `Result` type).
- Data in `services/database/`: add, update settings (name + limit in one write), move to position, delete with
  cascade; read `readBoardColumnsAndCards` for F1's `useLiveDatabaseQuery`. Every position change renumbers the
  siblings 0..n-1 in the same transaction (`renumberRowPositions`, reused by F3 for cards).
- New service `services/drag-and-drop/` (no product rules): the single `DndContext` (`BoardDragContext`), sensors
  (mouse distance 4, keyboard with `sortableKeyboardCoordinates`; screen spec adds touch hold 200ms — see below),
  screen-reader copy, and two hooks: `useBoardSortableItem(item, acceptedKinds)` and `useBoardDragMonitor(kind, …)`.
- How F3 tells column and card drags apart: each item carries `{ kind, itemId, label, parentId }`, drag id
  `${kind}:${itemId}`; drop targets of other kinds are disabled while a drag is active (`disabled: { droppable }`), so
  keyboard moves see only same-kind targets; each feature monitors only its own kind. F3 widens `BoardDragKind` to
  `'column' | 'card'`, renders its lists through `renderColumnCards`, and calls the monitor. No F2 rewrite.
- `BoardDragContext` wraps the row in `BoardColumnsView`. F2's plain list `ColumnCardTitles` (`<ol aria-label="Cards
  in {column name}">`) comes in through `renderColumnCards` from `lanes-app.tsx`; F3 replaces and deletes it.
- After a drop the row shows the new order from local state at once, then writes; local order clears only when the
  live order equals it, or on failure ("Couldn't save. Try again.", revert). The live reader is wrapped in
  `useCallback` keyed on `board.id` (an inline arrow would resubscribe and blank the board).
- Card limit input is `type="text"` + `inputMode="numeric"` (a number input turns '1e1'/'abc' into '').
- No new npm package (`@dnd-kit/core`, `sortable`, `utilities` installed; no `modifiers`, so no axis lock).

## Files
Create: every file named in the Tasks table, plus in `src/services/drag-and-drop/`: `board-drag-context.tsx`,
`board-drag-items.ts`, `use-board-sortable-item.ts`, `use-board-drag-monitor.ts`, `board-drag-announcements.ts`, `index.ts`, `Claude.md`.
Modify: `src/lanes-app.tsx` (`renderOpenBoard` → `<BoardColumnsView key={board.id} board renderColumnCards={…ColumnCardTitles} />`),
`src/services/database/index.ts` + `Claude.md`, `src/global-theme.css` (adds `--board-gap`, `--column-width`; F1's T10 supplies every other token and `.visually-hidden`),
glossary (Column constructs; "Card limit" = WIP/work limit), e2e-flows (column flows), components and services Claude.md.

## Interfaces
```ts
// components/columns (public via index.ts)
export const MAX_COLUMN_NAME_LENGTH = 60
export const COLUMN_NAME_LENGTH_MESSAGE = 'Column name must be 1–60 characters'   // en dash
export function validateColumnName(rawName: string): Result<string>               // trims; 'COLUMN_NAME_LENGTH'
export const MIN_CARD_LIMIT = 1, MAX_CARD_LIMIT = 99
export const CARD_LIMIT_RANGE_MESSAGE = 'Limit must be a whole number from 1 to 99'
/** Trims. '' → ok null. Else /^\d+$/ and 1..99 → ok number. '1e1','2.5','abc','-1','+5','0','100' → 'CARD_LIMIT_RANGE'. */
export function validateColumnCardLimit(rawLimit: string): Result<number | null>
export interface BoardColumnsViewProps { board: Board; renderColumnCards: (column: Column, cardsInColumn: Card[]) => ReactNode }
export function BoardColumnsView(props: BoardColumnsViewProps): ReactNode
export function ColumnCardTitles(props: { columnName: string; cards: Card[] }): ReactNode   // F3 deletes
// internal
export function formatColumnCardCount(cardCount: number, cardLimit: number | null): { text: string; isOverLimit: boolean }
  // null → { '3', false }; else { `${count} / ${limit}`, count > limit }
export function describeColumnDeletion(columnName: string, cardCount: number): string
  // 'Delete column "Doing" and its 2 cards?' / '... its 1 card?' (straight quotes)
export function groupCardsByColumn(columns: Column[], cards: Card[]): Map<string, Card[]>
export function useBoardColumnOrder(columns: Column[]): { orderedColumns: Column[]; saveErrorMessage: string | null }
// services/database
export interface BoardColumnsRows { columns: Column[]; cards: Card[] }   // sorted by position
export function readBoardColumnsAndCards(db: LanesDatabase, boardId: string): Promise<BoardColumnsRows>
export function addColumnToBoard(db: LanesDatabase, boardId: string, name: string): Promise<Column> // Pre (checked): valid name. Last position; 'Board not found'
export type ColumnSettings = Partial<{ name: string; cardLimit: number | null }>   // each form sends only its field
/** Pre (checked, throws): name passed validateColumnName; cardLimit null or 1–99. 'Column not found'. */
export function updateColumnSettings(db: LanesDatabase, columnId: string, settings: ColumnSettings): Promise<void>
export function moveColumnToPosition(db: LanesDatabase, columnId: string, targetPosition: number): Promise<void> // RangeError; renumbers
/** One rw transaction: checklist items of its cards, the cards, the column; renumbers the rest. Returns cards deleted. */
export function deleteColumnWithCards(db: LanesDatabase, columnId: string): Promise<number>
export function renumberRowPositions<T extends { position: number }>(rowsInOrder: T[]): T[]   // internal; changed rows only
// services/drag-and-drop
export type BoardDragKind = 'column'   // F3: 'column' | 'card'
export interface BoardDragItemData { kind: BoardDragKind; itemId: string; label: string; parentId: string }
export function toBoardDragId(kind: BoardDragKind, itemId: string): string
export function readBoardDragItemData(data: unknown): BoardDragItemData | null
export function BoardDragContext(props: { announcements: Announcements; renderDragOverlay(item: BoardDragItemData): ReactNode; children: ReactNode }): ReactNode
  // closestCenter; column copy comes from components/columns, not the service; F3 swaps these props for a kind registry
export function useBoardSortableItem(item: BoardDragItemData, acceptedKinds: readonly BoardDragKind[]): ReturnType<typeof useSortable>
export interface BoardDragEvent { active: BoardDragItemData; over: BoardDragItemData | null }
export function useBoardDragMonitor(kind: BoardDragKind, listener: { onDragStart?; onDragOver?; onDragEnd?; onDragCancel? }): void
```
Drag end: ignore if `over` is null or equals `active`; else local `arrayMove`, then `moveColumnToPosition`.

## Markup contract (tests depend on it)
- Column: `<section aria-labelledby={h3 id}>` (region named by the column name). Header `<h3>`, count `<span>`
  (`tabular-nums`) with `formatColumnCardCount().text`; over limit → sibling text `Over limit` (visually hidden),
  plus warning icon (`aria-hidden`) and a 2px warning top edge. At the limit ('5 / 5') no warning.
- Icon-only buttons (aria-label = title): "Move column" (drag handle; dnd-kit listeners only here via
  `setActivatorNodeRef`; `touch-action: none`; dnd-kit sets `aria-pressed="true"` while dragging, a test hook), "Column actions" (opens `role="menu"`
  with menuitems "Rename column", "Set limit", "Delete column"; arrows move, Escape closes and refocuses).
- Errors: `role="alert"` element under the field, linked by `aria-describedby`, `aria-invalid="true"` on the field.
- Loading: render nothing while the live query is `undefined`. Drag: full-size overlay (rotation, shadow); the slot
  keeps its size with a dashed outline; an open menu closes when a drag starts. One rename/limit form open at a time
  (state in `BoardColumnsView`). The delete dialog lives in `BoardColumnsView` with explicit focus targets.

## Tests to write
| AC | Kind | File |
|---|---|---|
| AC-1 | e2e | `tests/columns-add.spec.ts` (reading: error right after the blank submit): '   ' → alert, headings stay A, B; '  Review ' → A, B, Review; reload keeps it; DB positions 0..2 |
| AC-2 | unit | `src/components/columns/column-name-rules.test.ts`, `column-card-limit-rules.test.ts` (codes + exact messages; '' and '   ' → null; '1', '99', '01' → 1) |
| AC-3 | integration | `src/components/columns/column-card-count.test.tsx`: render `<LanesApp database={db} />` (so F3's required `wrapColumnsRow` prop cannot break it); direct Dexie writes 6 → 5 → 3 cards → limit null; scope `within(region 'Doing')` |
| AC-4 | e2e | `tests/columns-reorder.spec.ts`: keyboard B left → B, A, C; mouse C before B → C, B, A; A + Escape → C, B, A; reload; each region shows only its own card title; DB `columnId`s unchanged; positions 0..2 |
| AC-5 | e2e | `tests/columns-delete.spec.ts`: dialog named 'Delete column "Doing" and its 2 cards?'; Cancel → DB unchanged, focus on "Column actions"; Delete → column, cards, checklist items gone; 'Later' with no dialog; others unchanged except positions (renumbered on purpose; named in the test); focus lands on a real control |
| AC-6 | e2e | `tests/columns-edit.spec.ts`: rename '   ' → alert, 'Doing' kept; '  Next  ' saved; limit '5' → '2 / 5'; '0' → alert, DB limit 5; cleared → '2', DB null; reload after each saved change |
| support | integration | `src/services/database/column-queries.test.ts`: add at end; missing id throws; move renumbers; delete cascades + renumbers; other boards untouched |

## Test setup choices
- Vitest: F1's per-test database. Run e2e against the running app (`APP_PORT=5174`); never restart Docker.
- E2e helper `tests/helpers/column-board-rows.ts` → `buildColumnBoardRows({ columns: { name; cardLimit?;
  cardTitles; checklistTextsPerCard? }[] })`: board 'Columns test' at position 1, fixed ids (`e2e-f2-board`,
  `e2e-f2-col-<n>`, `e2e-f2-card-<n>-<m>`, `e2e-f2-item-…`); no `openBoardId`.
- E2e flow (fixed clock because F1's sample board uses today's date): `page.clock.setFixedTime(new Date('2026-03-10T12:00:00'))`, `goto('/')`, wait for h2 'Product launch',
  `putLanesRows`, `page.reload()`, pick 'Columns test' in combobox 'Board'.
- Column order = h3 texts inside `getByRole('main')`. Regions: `getByRole('region', { name, exact: true })`.
- Keyboard drag: focus "Move column" in the region, Space, wait `aria-pressed="true"`, ArrowLeft, Space.
- Mouse drag: `page.mouse` down on C's handle, move 10px, then `{ steps: 15 }` to B's handle left part, ~100ms,
  up; assert with `expect.poll`. No `locator.dragTo`.
- AC-5 "unchanged": snapshot with `readLanesRows`; other rows deep-equal; remaining columns keep id, boardId,
  name, cardLimit and relative order (positions renumbered); seed Todo (1 card), Doing (2 cards, each with 1 checklist
  item), Later (0 cards), Done (1 card); sample board rows fully unchanged.

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | Column name and card limit rules | column-name-rules.ts, column-card-limit-rules.ts | S |
| T2 | Column queries, deletion cascade, board read, renumber helper | services/database/column-queries.ts, column-deletion.ts, board-columns-reading.ts, row-positions.ts, index.ts, Claude.md | M |
| T3 | Board drag-and-drop service | services/drag-and-drop/* | M |
| T4 | Count text, deletion title, card grouping | column-card-count.ts | S |
| T5 | Header, count pill, actions menu, rename and limit forms, delete flow | column-header.tsx, column-count-pill.tsx, column-actions-menu.tsx, column-rename-form.tsx, column-limit-form.tsx, column-delete-flow.tsx, board-column.module.css, column-forms.module.css | M |
| T6 | Sortable column shell, add form, empty state, card titles | sortable-board-column.tsx, add-column-form.tsx, columns-empty-state.tsx, column-card-titles.tsx | M |
| T7 | Columns view and row, order hook | board-columns-view.tsx, board-columns-row.tsx, use-board-column-order.ts, board-columns-view.module.css, index.ts, Claude.md | M |
| T8 | Plug the view into the open board | src/lanes-app.tsx, src/global-theme.css | S |
| T9 | Docs: glossary, e2e flows, folder notes | .claude/specs/glossary.md, .claude/specs/e2e-flows.md, src/components/Claude.md, src/services/Claude.md | S |
Order: T1–T4 first (any order); T5 needs T1, T4; T6 needs T5; T7 needs T3, T6; T8 needs T7 and F1.

## Reconciled with the screen spec (overrides the architect's copy above)
- Controls: "Column actions" menu with "Rename column", "Set limit", "Delete column" (not separate Edit/Delete
  buttons). Rename and limit are separate inline forms; both still save through `updateColumnSettings`.
- Rename form: field "Column name" (visually hidden label), "Save", "Cancel"; focus back to "Column actions".
- Limit form: field "Card limit", hint "Leave empty for no limit.", "Save", "Cancel".
- Add form: field "Column name" (visible label) + "Add column", at the end of the row. Tests scope the rename
  field inside the column's region; the add field is the one outside any column region.
- Delete dialog: title from `describeColumnDeletion`, body "This can't be undone.", "Cancel" (focused) and danger
  "Delete". After a delete, focus goes to the next column's "Column actions" (else the add field); a hidden
  `role="status"` says "Column deleted.".
- Empty board: `<h3>` "No columns yet", text "Add a column for each step of your work, like To do, Doing and
  Done.", and the add form inside it (replaces F1's sentence; F1 AC-2 checks the database and regions).
- Empty column body: "No cards yet" in a dashed box (min-height 96px, scrolls on its own).
- Long names wrap to 2 lines, then "…" (tooltip). TouchSensor (200ms hold) is added now, not in F3.
- Screen-reader copy: exactly as in `F2-columns.md` (instructions, picked up, now at, dropped, move cancelled).
- Assumed (unattended): plain card titles in F2; no axis lock; the UI decides "empty column" from the live count.

## Second opinion (haiku fallback; opencode models rate-limited)
Applied: AC-5 renumbering named; AC-1 reading; delete dialog focus; `useCallback` reader; overlay and slot; partial
settings; local order rule; tokens; display helpers merged; handle `touch-action: none`; one open form; '01' → 1; task order.
Rejected: dropping `parentId` and `renderColumnCards` (F3 uses both); refusing a blank limit ('   ' = cleared = no
limit, as the screen spec's hint says).
