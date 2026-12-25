# F3: Add and move cards (code design)

By code-architect in sprint-plan (sprint 001), short form. Builds on the F1 and F2 designs. Screen spec
`F3-cards-drag.md`; the "Reconciled" section at the end overrides copy and behaviour above it.

## Approach
- Rule `components/cards/card-title-rules.ts`: `validateCardTitle` trims, 1–120 (F4 reuses it).
- Data `services/database/card-queries.ts`: `addCardToColumn` (read count + write in one rw transaction, last),
  `moveCardToPosition` (one rw transaction: remove, insert, `renumberRowPositions` on both; same column: range
  0..n-1, one renumber). Never reads `cardLimit` (warning only). No card delete in F3.
- Live order: `BoardCardOrderProvider`, rendered inside F2's `BoardDragContext` through a new required
  `BoardColumnsView` prop `wrapColumnsRow`. It holds the drag preview (card ids per column), the local order after a
  drop (until the live query catches up, like F2's column order) and the save error ("Couldn't save. Try again." in
  a hidden `role="status"`; order reverts).
- Card monitor `useBoardDragMonitor('card')`: `onDragStart` records the start place; `onDragOver` handles only
  column crossing (over a card in another column → that index; over another list → end; guard
  `recentlyMovedToNewColumn`); `onDragEnd` computes the final place from the preview (same-column card → `arrayMove`),
  writes nothing if unchanged, else shows local order then `moveCardToPosition`; `onDragCancel` clears the preview.
- Every column body is always a drop zone of kind `'card-list'` (`useBoardDropZone`, ≥ 72px, at any card count). "No cards yet" moves from F2's view into `ColumnCardList` and follows the preview.
- Collisions `detectBoardCollisions` (replaces `closestCenter`): column drags keep `closestCenter`; card drags use
  `pointerWithin`, else `rectIntersection` (keyboard); a card hit beats a list hit; a list hit alone → the list if
  empty or below its last card, else the nearest card centre; nothing hit → keep the last result.
- Keyboard `boardKeyboardCoordinates` (replaces `sortableKeyboardCoordinates`; column drags delegate to it): cards
  Up/Down step within the column (nothing at the ends); Left/Right go to the nearest enabled `card-list` zone in
  that direction (landing index: see Reconciled). The tile wraps dnd-kit's `onKeyDown` and returns early on Enter
  (global sensor kept), so Space picks up and Enter stays free for F4. Sensor `keyboardCodes`: start Space/Enter,
  end Space/Enter, cancel Escape (Tab never drops).
- One `<DragOverlay>` per drag area: it moves into `BoardDragContext`; each kind registers its overlay renderer and
  announcements with `useRegisterBoardDragKind(kind, …)`.
- Touch: F2's TouchSensor (hold 200ms, tolerance 5px); tile `touch-action: manipulation`, `user-select: none`.
- Layout: the card list scrolls (`flex: 1; min-height: 0; overflow-y: auto`), the add-card form is pinned below.
- No new npm package.

## Files
Create `src/components/cards/`: `card-title-rules.ts`, `card-order-preview.ts`, `use-board-card-order.ts`,
`board-card-order-context.tsx`, `card-drag-announcements.ts`, `column-card-list.tsx`, `sortable-card-tile.tsx`,
`card-tile-face.tsx`, `add-card-form.tsx`, `card-tile.module.css`, `column-card-list.module.css`, `index.ts`,
`Claude.md`. Create `src/services/database/card-queries.ts`; `src/services/drag-and-drop/`
`board-collision-detection.ts`, `board-keyboard-coordinates.ts`, `use-board-drop-zone.ts`, `board-drag-kind-registry.tsx`.
Modify: `services/database/index.ts`, `Claude.md`; `services/drag-and-drop/board-drag-items.ts`,
`board-drag-context.tsx`, `use-board-drag-monitor.ts`, `index.ts`, `Claude.md`; `components/columns/
board-columns-view.tsx` (`wrapColumnsRow`), `board-column.module.css` (body `overflow: hidden`), `index.ts`,
`Claude.md`; `src/lanes-app.tsx`; `.claude/specs/glossary.md`; `.claude/specs/e2e-flows.md`; `src/components/Claude.md`.
Delete: `src/components/columns/column-card-titles.tsx`.

## Interfaces
```ts
// components/cards
export const MAX_CARD_TITLE_LENGTH = 120
export const CARD_TITLE_LENGTH_MESSAGE = 'Card title must be 1–120 characters'   // en dash
export function validateCardTitle(rawTitle: string): Result<string>               // 'CARD_TITLE_LENGTH'
export function ColumnCardList(props: { column: Column; cardsInColumn: Card[] }): ReactNode
export function BoardCardOrderProvider(props: { cards: Card[]; children: ReactNode }): ReactNode
export type CardIdsByColumn = ReadonlyMap<string, readonly string[]>
export interface CardPlace { columnId: string; index: number }
export function groupCardIdsByColumn(cards: Card[]): CardIdsByColumn
export function findCardPlace(order: CardIdsByColumn, cardId: string): CardPlace | null
export function moveCardIdToPlace(order: CardIdsByColumn, cardId: string, target: CardPlace): CardIdsByColumn
export function useColumnCardsInOrder(columnId: string, cardsInColumn: Card[]): Card[]
// services/database
/** Post: last position; boardId from the column; description '', dueDate null, labelIds []. 'Column not found'. */
export function addCardToColumn(db: LanesDatabase, columnId: string, title: string): Promise<Card>
/** One rw transaction. 'Card not found', 'Column not found', 'Card and column are on different boards'; RangeError
 *  outside 0..target count. Post: columnId = target; both columns 0..n-1. Ignores cardLimit. */
export function moveCardToPosition(db: LanesDatabase, cardId: string, targetColumnId: string, targetPosition: number): Promise<void>
// services/drag-and-drop
export type BoardDragKind = 'column' | 'card'
export type BoardDropTargetKind = BoardDragKind | 'card-list'
export interface BoardDropTargetData { kind: BoardDropTargetKind; itemId: string; label: string; parentId: string }
export interface BoardDragItemData extends BoardDropTargetData { kind: BoardDragKind }   // card: parentId = columnId
export interface BoardDragEvent { active: BoardDragItemData; over: BoardDropTargetData | null }
export function useBoardDropZone(target: BoardDropTargetData, acceptedKinds: readonly BoardDragKind[]): ReturnType<typeof useDroppable>
export const detectBoardCollisions: CollisionDetection
export const boardKeyboardCoordinates: KeyboardCoordinateGetter
export function useRegisterBoardDragKind(kind: BoardDragKind, registration: { renderDragOverlay(item: BoardDragItemData): ReactNode; announcements: Announcements; screenReaderInstructionsId?: string }): void
// components/columns: BoardColumnsViewProps gains
//   wrapColumnsRow: (row: ReactNode, rows: BoardColumnsRows) => ReactNode   // inside BoardDragContext
```
`lanes-app.tsx`: `renderColumnCards={(column, cards) => <ColumnCardList column={column} cardsInColumn={cards} />}`,
`wrapColumnsRow={(row, rows) => <BoardCardOrderProvider cards={rows.cards}>{row}</BoardCardOrderProvider>}`.

## Markup contract
- In each column region: `<ol aria-label="Cards in {column name}">`, one `<li>` per card in order (sortable node).
- Activator inside the `<li>`: `role="button"`, `tabIndex=0`, `aria-roledescription="card"` and `aria-describedby` set
  after the dnd-kit attribute spread (so they win), `aria-pressed="true"` while dragging, accessible name = the card title (visible text), `aria-describedby` → hidden card instructions.
- Add-card form below the list: label "Card title" (visually hidden), button "Add card", Enter submits; error
  `role="alert"` + `aria-invalid` + `aria-describedby`, typed text kept, nothing written; success → saved last,
  field cleared and focused, list scrolls to the new card.

## Tests to write
| AC | Kind | File |
|---|---|---|
| AC-1 | e2e | `tests/cards-add.spec.ts` |
| AC-2 | integration + unit | `src/components/cards/add-card-form.test.tsx` (alert, field keeps text, `db.cards` deep-equal snapshot; padded 120 saved), `card-title-rules.test.ts` |
| AC-3 | e2e | `tests/cards-move-mouse.spec.ts` (a1 between b1 and b2, a2 into empty C; reload; DB positions 0..n-1) |
| AC-4 | e2e | `tests/cards-move-keyboard.spec.ts` (exact key sequence; Escape changes nothing; reload) |
| AC-5 | e2e | `tests/cards-move-touch.spec.ts` (360×740 touch; scroll Doing into view, aim at its visible centre; height chain `100dvh`, add field bottom ≤ 740; scrollWidth 360) |
| AC-6 | integration | `src/components/cards/card-move-over-limit.test.tsx` (render `LanesApp` with the test `database` prop, so no sample board; `moveCardToPosition(db, a2, B, 0)`; positions; '6 / 5' and "Over limit") |
| support | integration / unit | `src/services/database/card-queries.test.ts`, `src/components/cards/card-order-preview.test.ts` |

F2 tests stay valid: F3 keeps `<ol aria-label="Cards in {name}">`, one `<li>` per card in position order, title as
visible text in its own region; F2's tests render `LanesApp`, so a required `wrapColumnsRow` is safe; column drags still use `closestCenter` and
`sortableKeyboardCoordinates`.

## Test setup choices
- Vitest: F1's per-test database; no user-event package (`fireEvent.change`, `fireEvent.click`); `findBy…`/`waitFor`.
- E2e seeding: F2's `tests/helpers/column-board-rows.ts` + F1's `putLanesRows`/`readLanesRows`; fixed clock
  `2026-03-10T12:00:00`, `goto('/')`, wait h2 'Product launch', write rows, `page.reload()`, pick 'Columns test'.
- New helper `tests/helpers/card-drag-gestures.ts`: `readColumnCardTitles(page, column)`; `dragCardByMouse` (mouse
  down at tile centre, move 10px, `{ steps: 15 }` to target, wait 100ms, up; between b1 and b2 = 25% down b2's tile;
  empty C = centre of its "No cards yet" box); `dragCardByTouch` via CDP `Input.dispatchTouchEvent` (start, wait
  300ms, 15 moves, end; Chromium only). Wait on state (`aria-pressed`, DOM order) instead of fixed sleeps, except
  the touch hold.
- Keyboard recipe: focus activator, Space, wait `aria-pressed="true"`, arrow, Space/Escape; re-locate the card by
  name before each step; assert with `expect.poll`.
- AC-5: `test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true })`.
- Run against the running app (`APP_PORT=5174`); never restart Docker; `exact: true` on names.

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | Card title rule | components/cards/card-title-rules.ts | S |
| T2 | Card queries: add at end, move with both columns renumbered | services/database/card-queries.ts, index.ts, Claude.md | M |
| T3 | Drag kinds, drop-zone hook, monitor over type, kind registry with one overlay | services/drag-and-drop/board-drag-items.ts, use-board-drop-zone.ts, use-board-drag-monitor.ts, board-drag-kind-registry.tsx, board-drag-context.tsx, index.ts, Claude.md | M |
| T4 | Collision detection and keyboard coordinates for cards | services/drag-and-drop/board-collision-detection.ts, board-keyboard-coordinates.ts, board-drag-context.tsx | M |
| T5 | Pure card order preview helpers | components/cards/card-order-preview.ts | S |
| T6 | Card order hook, provider, status region, announcements | use-board-card-order.ts, board-card-order-context.tsx, card-drag-announcements.ts | L |
| T7 | Sortable card tile and face | sortable-card-tile.tsx, card-tile-face.tsx, card-tile.module.css | M |
| T8 | Column card list with drop zone, empty box, add-card form | column-card-list.tsx, add-card-form.tsx, column-card-list.module.css, index.ts, Claude.md | M |
| T9 | Wire into columns view and app; delete ColumnCardTitles | components/columns/board-columns-view.tsx, board-column.module.css, column-card-titles.tsx (delete), columns/index.ts, columns/Claude.md, src/lanes-app.tsx | S |
| T10 | Docs: glossary, e2e flows, folder notes | .claude/specs/glossary.md, .claude/specs/e2e-flows.md, src/components/Claude.md | S |

## Reconciled with the screen spec (overrides the copy and behaviour above)
- Left/Right lands at the same position number in the next column, or at the end if it is shorter (AC-4: a3 into
  empty B lands at position 1 either way).
- Add-card field placeholder "Add a card"; label "Card title"; button "Add card" with an `aria-hidden` "+" icon.
- Long titles wrap anywhere, at most 4 lines, then "…"; full title in the tooltip and in announcements.
- Reserved tile rows: labels above the title (F4), due date left / checklist progress right below it (F9); empty
  rows are not drawn.
- Screen-reader copy: exactly as in `F3-cards-drag.md` (instructions, picked up, now in, dropped, move cancelled).
- Rejected from the screen spec (kept simple): header counts and the " Over limit: 6 / 5." announcement suffix do
  not follow the drag preview; the header follows saved data, so the over-limit look appears right after the drop.
- Assumed (unattended): no card delete in F3; Enter reserved for F4 (Space alone picks up a card).

## Second opinion (haiku fallback; opencode models rate-limited)
Applied: drop zone always registered; Enter skipped in the tile's key handler; Tab never drops; ARIA overrides after
the spread; same-column range and one renumber; add in one transaction; AC-5 aims at the visible Doing centre with a
`100dvh` height chain; AC-6 uses the test database; state waits over sleeps; `wrapColumnsRow` required (no shim).
Rejected: a `test:e2e` script (existing specs run with `env APP_PORT=5174 npx playwright test`); merging small files
(they keep each under 150 lines). Checked, no issue: the card shape matches F1; F2 regressions noted above.
