# F9: Due dates and checklists on cards (code design)

Written by code-architect during sprint-plan (sprint 001), saved in short form. Builds on the F1–F4 code designs and
their "Reconciled" and "Second opinion" sections (none built yet). Screen spec: `F9-due-dates-checklists.md`. The
"Reconciled with the screen spec" section at the end overrides anything above it.

## Approach
- **Overdue rule** (pure, no `Date` inside): `dueDate !== null && dueDate < today && columnId !== lastColumnId`.
  Zero-padded 'YYYY-MM-DD' strings sort like dates, so a string compare works in every timezone. A one-column board
  never has an overdue card; `lastColumnId === null` (no columns) → false. Exported for F5.
- **Today**: `useLocalToday()` in `services/local-dates` returns `formatLocalDate(new Date())`; re-reads on window
  `focus`, `visibilitychange`, and a timer for the next local midnight + 1s.
- **`BoardDueDatesProvider`** (per open board) holds `{ today, lastColumnId }` (last item of F2's `readBoardColumnsAndCards`).
  It sits in `lanes-app.tsx` above `BoardColumnsView`, next to `BoardLabelsProvider`, so the F3 drag overlay reads it.
- **Which column counts**: the tile checks the column it is drawn in (`displayColumnId` from `ColumnCardList`), not
  `card.columnId`, so the badge drops right after a drop, before the database catches up (AC-2).
- **Checklist edits save at once as their own rows; the due date goes through F4's draft and its one Save.** AC-4
  wants '0 / 1' right after a delete with no Save; AC-3 wants '1 / 3' before the reload; F4 already writes labels at
  once. Cancel does not undo checklist changes (hint "Checklist changes save right away."). `dueDate` joins
  `CardDetailsChanges` and `updateCardDetails` writes it.
- **Tile meta row** (F3's reserved row): due date left, progress right; empty row not drawn. Due text from
  `formatDueDateLabel` ("Mar 9" / "Mar 9, 2027"). Overdue adds a visible 'Overdue' badge (warning tokens + icon).
  Progress only when total > 0.
- **Progress for tiles**: `BoardChecklistProgressProvider({ boardId })`, one live query → Map card id → `{done, total}`.
- **No component-to-component imports** (F4's rule): `lanes-app.tsx` composes. `ColumnCardList` gains
  `renderCardMeta(card, displayColumnId)` (tile and overlay) next to F4's `renderCardLabels`; `CardEditorProvider`
  gains `renderEditorSections({ cardId, draft, updateDraft })` that fills F4's `CardEditorSections` area.
- New folders `components/due-dates/` and `components/checklists/` (one per glossary term). No new npm package.

## Files
Create: `src/services/local-dates/use-local-today.ts`, `local-date-validation.ts` (`isLocalDate`; F6 reuses it);
`src/services/database/checklist-queries.ts`, `board-checklist-progress.ts`;
`src/components/due-dates/`: `card-overdue-rule.ts`, `due-date-label.ts`, `board-due-dates-context.tsx`,
`card-due-date-badge.tsx`, `card-due-date-field.tsx`, `due-dates.module.css`, `index.ts`, `Claude.md`;
`src/components/checklists/`: `checklist-item-rules.ts`, `checklist-progress-text.ts`,
`board-checklist-progress-context.tsx`, `card-checklist-progress.tsx`, `card-checklist-editor.tsx`,
`checklist-item-row.tsx`, `checklists.module.css`, `index.ts`, `Claude.md`.
Modify: `services/local-dates/index.ts`, `services/database/index.ts`, both `Claude.md`; `services/database/
card-details-queries.ts` (store `dueDate`; 'Invalid due date' if not null and not `isLocalDate`);
`components/cards/use-card-editor-draft.ts` (copy `dueDate`), `card-editor-context.tsx` (`renderEditorSections`),
`card-editor-form.tsx`, `card-tile-face.tsx`, `sortable-card-tile.tsx` (`displayColumnId`, meta row,
`aria-describedby` ids), `column-card-list.tsx` (`renderCardMeta`), `card-tile.module.css`, `cards/Claude.md`;
`src/lanes-app.tsx`; `.claude/specs/glossary.md` (Due date, Overdue, Checklist, Checklist item);
`.claude/specs/e2e-flows.md`; `src/components/Claude.md`.

## Interfaces
```ts
// services/local-dates
export function isLocalDate(value: unknown): value is LocalDate   // /^\d{4}-\d{2}-\d{2}$/ and a real calendar day
export function useLocalToday(): LocalDate
// services/database
export function readCardChecklistItems(db: LanesDatabase, cardId: string): Promise<ChecklistItem[]>  // by position
/** Pre (checked): text passed validateChecklistItemText. rw (cards, checklistItems). 'Card not found'.
 *  Post: position = count, done false. */
export function addChecklistItem(db: LanesDatabase, cardId: string, text: string): Promise<ChecklistItem>
export function setChecklistItemDone(db: LanesDatabase, itemId: string, done: boolean): Promise<void> // 'Checklist item not found'
/** rw: delete, then renumberRowPositions on the card's other items (0..n-1). 'Checklist item not found'. */
export function deleteChecklistItem(db: LanesDatabase, itemId: string): Promise<void>
export interface ChecklistProgress { done: number; total: number }
export function readBoardChecklistProgress(db: LanesDatabase, boardId: string): Promise<Map<string, ChecklistProgress>>
// components/due-dates
/** Pure; string compare only. Pre: valid LocalDates. */
export function isCardOverdue(card: Pick<Card, 'dueDate' | 'columnId'>, lastColumnId: string | null, today: LocalDate): boolean
export function formatDueDateLabel(dueDate: LocalDate, today: LocalDate): string  // Intl en-US, timeZone 'UTC', Date.UTC parts
export function formatDueDateSpoken(dueDate: LocalDate): string                    // "March 9, 2026"
export const OVERDUE_BADGE_TEXT = 'Overdue'
export function BoardDueDatesProvider(props: { boardId: string; children: ReactNode }): ReactNode
export function useBoardDueDates(): { today: LocalDate; lastColumnId: string | null }  // throws without provider
export function CardDueDateBadge(props: { card: Card; displayColumnId: string }): ReactNode   // null if no date
export function CardDueDateField(props: { value: LocalDate | null; onChange(value: LocalDate | null): void }): ReactNode // input '' → null
// components/checklists
export const MAX_CHECKLIST_ITEM_LENGTH = 200
export const CHECKLIST_ITEM_LENGTH_MESSAGE = 'Item must be 1–200 characters'   // en dash; screen spec copy; F6 reuses
export function validateChecklistItemText(rawText: string): Result<string>    // trims; 'CHECKLIST_ITEM_LENGTH'
export function formatChecklistProgress(progress: ChecklistProgress | undefined): string | null // total 0 → null; `${done} / ${total}`
export function BoardChecklistProgressProvider(props: { boardId: string; children: ReactNode }): ReactNode
export function CardChecklistProgress(props: { cardId: string }): ReactNode   // null when no items
export function CardChecklistEditor(props: { cardId: string }): ReactNode     // writes rows at once
// components/cards
export type CardDetailsChanges = Pick<Card, 'title' | 'description' | 'labelIds' | 'dueDate'>
```
`lanes-app.tsx`: `<BoardLabelsProvider key><BoardDueDatesProvider boardId><BoardChecklistProgressProvider boardId>
<CardEditorProvider renderLabelPicker renderEditorSections>…`.

## Tests to write
| AC | Kind | File |
|---|---|---|
| AC-1 | unit | `src/components/due-dates/card-overdue-rule.test.ts`: the 5 cases (incl. one-column board) inside `for (timeZone of ['America/New_York','Asia/Tokyo'])`; `formatLocalDate(new Date('2026-03-10T03:30:00Z'))` is '2026-03-09' in New York and '2026-03-10' in Tokyo |
| AC-2 | e2e | `tests/due-date-overdue.spec.ts`: steps 1–5, Save each time; moves with the F3 keyboard recipe (Space, arrows, Space; never Enter); after reload 'Due date' is '2026-03-09'; after step 5 it is '' |
| AC-3 | e2e | `tests/checklist-progress.spec.ts`: tile '1 / 3' with the dialog open (read with `getByText('1 / 3', { exact: true })` inside the tile, not `getByRole`, since the modal makes the board inert), after closing, after reload; editor checkboxes Draft, Review, Send in order, only Draft checked |
| AC-4 | integration | `src/components/checklists/checklist-delete-progress.test.tsx`: seed with Dexie, render `<LanesApp database>`, open editor, submit '   ' (nothing added), delete both; `unmount()`, render again; `db.checklistItems.where('cardId')` count 0 |
| support | unit / integration | `checklist-item-rules.test.ts`, `checklist-progress-text.test.ts`, `due-date-label.test.ts`, `local-date-validation.test.ts`, `src/services/database/checklist-queries.test.ts` (positions 0..n-1 after delete; 'Card not found'); `card-due-date-field.test.tsx` (clearing gives null); `due-date-checklist-enter-guard.test.tsx` (Enter in 'Due date' and in 'Checklist item' leaves `db.cards.get` unchanged, no save status) |

Keep green: F1 `start-lanes-session.test.tsx` (overdue sample card), `boards-*.spec.ts`, `tests/seed.spec.ts`; F2
`columns-delete.spec.ts`, `column-queries.test.ts`; F3 `cards-move-*.spec.ts`; F4 editor and label tests (icons stay
inline `<svg>`). **The test-designer changes F4's `card-details-queries.test.ts`**: each `updateCardDetails` call gains
`dueDate: null` (the field becomes required). Implementers never edit tests.

## Test setup choices
- AC-1 timezone: set `process.env.TZ` in `beforeEach`, restore in `afterEach` (vitest 5.1.2 forks pool: one process
  per file). First assert the switch worked: `new Date('2026-03-10T12:00:00Z').getTimezoneOffset()` is 240 (New York)
  and -540 (Tokyo). Only if that fails: two vitest `projects` with `env: { TZ }` (test-designer owns that change).
- E2e: `test.use({ timezoneId: 'America/New_York' })` for AC-2; `page.clock.setFixedTime(new Date(
  '2026-03-10T16:00:00Z'))` before `goto('/')` (explicit `Z`). Dates set with `fill()` on 'Due date'; cleared with
  'Clear due date'. Seed `buildColumnBoardRows({ columns: [{ name: 'Todo', cardTitles: ['Write report'] }, { name:
  'Done', cardTitles: [] }] })` + `putLanesRows`, reload, pick 'Columns test'. Tile scope: `listitem` filtered by
  button 'Write report'; editor scope `getByRole('dialog')`; `exact: true`; app on `APP_PORT=5174`; never restart Docker.
- Integration: F1's per-test database and dialog polyfill; AC-4 seeds Draft (done, 0) and Review (not done, 1) and
  uses the real clock (no fake timers: it only checks counts). Confirm on the first run that `page.clock` survives reload.

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | Local-date check and today hook | services/local-dates/local-date-validation.ts, use-local-today.ts, index.ts, Claude.md | S |
| T2 | Checklist queries with positions in transactions | services/database/checklist-queries.ts, index.ts, Claude.md | M |
| T3 | Board progress read; save dueDate | services/database/board-checklist-progress.ts, card-details-queries.ts | M |
| T4 | Overdue rule and due-date labels | components/due-dates/card-overdue-rule.ts, due-date-label.ts | S |
| T5 | Checklist item rule and progress text | components/checklists/checklist-item-rules.ts, checklist-progress-text.ts | S |
| T6 | Due-dates provider and tile badge | due-dates/board-due-dates-context.tsx, card-due-date-badge.tsx, due-dates.module.css | M |
| T7 | Checklist progress provider and tile progress | checklists/board-checklist-progress-context.tsx, card-checklist-progress.tsx | S |
| T8 | Tile meta row and display column | cards/card-tile-face.tsx, sortable-card-tile.tsx, column-card-list.tsx, card-tile.module.css | S |
| T9 | Due date field in the draft | due-dates/card-due-date-field.tsx, index.ts, Claude.md; cards/use-card-editor-draft.ts | M |
| T10 | Checklist editor (add, tick, delete, Enter guard, focus, status) | checklists/card-checklist-editor.tsx, checklist-item-row.tsx, checklists.module.css, index.ts, Claude.md | M |
| T11 | Editor sections slot and provider wiring (cards/Claude.md notes checklist writes survive Cancel; if lanes-app.tsx passes ~120 lines, move the provider stack to its own file) | cards/card-editor-context.tsx, card-editor-form.tsx, cards/Claude.md, src/lanes-app.tsx | S |
| T12 | Docs: glossary terms, e2e flows, folder notes | .claude/specs/glossary.md, .claude/specs/e2e-flows.md, src/components/Claude.md | S |

## Reconciled with the screen spec (overrides the above)
- Blank, spaces-only or 201+ character item → error "Item must be 1–200 characters" (`role="alert"`, `aria-invalid`,
  typed text kept, nothing written), not a silent refusal. AC-4 only needs "not added", so both readings pass it.
- Add field: visually hidden label "Checklist item", placeholder "Add an item", button "Add item" (`aria-busy` while
  adding); delete button `aria-label` = `title` = `Delete item "{text}"`; statuses "Item added.", "Item deleted.";
  empty list "No items yet."; header progress "{done} of {total} done".
- Tile hidden texts: "Due March 9, 2026." (full date always) and "Checklist: 1 of 3 done."; overdue is read from
  the visible badge's id (no hidden copy, so `getByText('Overdue')` finds one per tile).
- Enter in the date input or the checklist field never saves the card (`type="button"`, `preventDefault`).
- Assumed (unattended): checklist saves at once, due date with Save (AC-2 says "sets its due date"; the test clicks
  Save after each step, matching F4's one-Save editor; the backlog text is left as written); items 1–200 trimmed; no rename or reorder of
  items; no vitest config change unless the TZ check fails; F4's render-prop composition extended, not imports.

## Second opinion (haiku fallback; opencode models rate-limited)
Applied: real UTC instant for the AC-1 timezone check; AC-3 tile read by exact text (board inert under the modal);
`last-column-reading.ts` dropped (F2's read gives the last column); '' → null in the date field, with a test; Enter
guard test; checklist-survives-Cancel noted for F4's folder note and glossary; no fake timers in AC-4; lanes-app size
note; clock-after-reload check. Rejected: amending AC-2's backlog text (unattended; recorded as Assumed instead).
