# F1 — Boards (code design)

Written by code-architect during sprint-plan (sprint 001). Screen spec: `roadmap/designs/F1-boards.md` (wins on visuals and copy).

## Approach
- **Schema first, fixed for the sprint**: Dexie version 2 declares all six tables with string ids and the indexes F2–F6 need.
  Later items add plain fields only (no new version unless they add an index).
- **Services** hold data access and shared UI plumbing (no product rules): `services/database/` (schema, queries, React
  context, live-query hook), `services/dialogs/` (shared confirm dialog), `services/local-dates/`, `services/results/`.
- **`components/boards/`**: board name rule, open-board choice, sample board content, board UI.
- **Entry**: `src/start-lanes-session.ts` opens the database and seeds once before React mounts (StrictMode-safe).
- **Live data with Dexie's built-in `liveQuery`** (own ~35-line hook). Assumed: no new npm dependency — the Docker app
  mounts `node_modules` as an anonymous volume, so a new package never reaches the running container.
- **Settings in IndexedDB** (`settings`): seeded marker and open board id change in the same transactions as edits.

## Data model (Dexie version 2)
String ids from `createRowId()` (32 hex chars from `crypto.getRandomValues`; `randomUUID` needs a secure context).
```ts
this.version(1).stores({})
this.version(2).stores({
  boards: 'id, position',
  columns: 'id, boardId, [boardId+position]',
  cards: 'id, boardId, columnId, [columnId+position]',
  labels: 'id, boardId',
  checklistItems: 'id, cardId, [cardId+position]',
  settings: 'key',
})
// lanes-rows.ts
export const LABEL_COLOURS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'] as const
export type LabelColour = (typeof LABEL_COLOURS)[number]
export interface Board { id: string; name: string; position: number }
export interface Column { id: string; boardId: string; name: string; cardLimit: number | null; position: number }
export interface Card { id: string; boardId: string; columnId: string; title: string; description: string
  dueDate: LocalDate | null; labelIds: string[]; position: number }
export interface Label { id: string; boardId: string; name: string; colour: LabelColour }
export interface ChecklistItem { id: string; cardId: string; text: string; done: boolean; position: number }
export type LanesSetting = { key: 'sampleBoardSeeded'; value: true } | { key: 'openBoardId'; value: string }
export interface BoardContentRows { board: Board; columns: Column[]; labels: Label[]; cards: Card[]; checklistItems: ChecklistItem[] }
```
Invariants (TSDoc in `lanes-rows.ts`): positions run 0..n-1 per parent (boards overall, columns per board, cards per
column, items per card); `card.boardId` equals its column's boardId; `card.labelIds` name labels of the same board;
`cardLimit` is null or 1–99; labels display sorted by name ignoring case; `sampleBoardSeeded` is never deleted;
`openBoardId` is deleted when the last board goes. Assumed: the open board is shared across tabs.

## Sample 'Product launch' board (offsets in days from today)
Labels: Design purple, Engineering blue, Marketing orange, Urgent red, Docs yellow.
- **Backlog** (no limit): 'Plan launch webinar' (Marketing, no date, description "Pick a date, a host and three demo
  stories."); 'Collect beta testimonials' (Marketing, +9); 'Translate onboarding emails' (Docs, no date)
- **To do** (limit 4): 'Write press release' (Marketing, +2, checklist Draft ✓, Legal review, Send to agency);
  'Design social media kit' (Design, +5); 'Update pricing FAQ' (Docs, no date)
- **In progress** (limit 3, holds 4 → over limit): 'Finalize pricing page' (Engineering, Urgent, **−1 overdue**,
  checklist Copy approved ✓, Stripe plans set up ✓, Test on mobile); 'Record product demo video' (Design, Marketing, 0);
  'Fix sign-up email bug' (Engineering, Urgent, +1); 'Prepare launch-day runbook' (Engineering, no date)
- **Review** (limit 2): 'Landing page hero copy' (Docs, Marketing, +3)
- **Done** (no limit): 'Choose launch date' (−6, last column so not overdue); 'Set up analytics dashboard'
  (Engineering, no date, checklist Events defined ✓, Dashboard shared ✓)
Guarantees: F1 AC-1 counts; F5 AC-4 has overdue, due-today, no-date cards and an overdue card labelled 'Urgent'.

## Interfaces
```ts
// services/database/index.ts re-exports every name below plus LANES_DATABASE_NAME, openLanesDatabase, row types, createRowId
function listBoards(database: LanesDatabase): Promise<Board[]>               // sorted by position
/** Pre: name passed validateBoardName. Post: board at position = count, made the open board (same transaction). */
function createBoard(database: LanesDatabase, name: string): Promise<Board>
function renameBoard(database: LanesDatabase, boardId: string, name: string): Promise<void> // get+put in one tx; 'Board not found' only if missing (same name is fine)
/** One rw transaction: deletes the board's checklist items, cards, columns, labels and the board; renumbers boards
 *  left; openBoardId = first board left by position, or key deleted. Returns new open id or null. */
function deleteBoardWithContents(database: LanesDatabase, boardId: string): Promise<string | null>
function readOpenBoardId(database: LanesDatabase): Promise<string | null>
function saveOpenBoardId(database: LanesDatabase, boardId: string): Promise<void>
/** One rw transaction: marker present → false; else writes marker, rows, openBoardId = rows.board.id → true. */
function seedSampleBoardOnce(database: LanesDatabase, rows: BoardContentRows): Promise<boolean>
function LanesDatabaseProvider(props: { database: LanesDatabase; children: ReactNode }): ReactNode
function useLanesDatabase(): LanesDatabase    // throws Error('LanesDatabaseProvider is missing')
/** liveQuery subscription; undefined until the first result; resubscribes only when deps change. BoardsShell reads
 *  { boards, openBoardId } in ONE live query so they never settle a frame apart. */
function useLiveDatabaseQuery<T>(readRows: (database: LanesDatabase) => Promise<T>, deps: DependencyList = []): T | undefined
// services/local-dates: type LocalDate = string ('YYYY-MM-DD' local); formatLocalDate(moment: Date) (local getters,
// never toISOString); addDaysToLocalDate(date, days) via new Date(y, m - 1, d + days) (never ms maths: DST)
// services/results: interface AppError { errorCode; message; context? }; type Result<T> = {ok:true;value:T}|{ok:false;error:AppError}
// services/dialogs/confirm-dialog.tsx
export interface ConfirmDialogProps { title: string; message: ReactNode; confirmLabel: string; cancelLabel?: string
  onConfirm: () => void; onCancel: () => void }
/** Mounted only while open; showModal() on mount, focus on Cancel; Escape (cancel event, plus onKeyDown for jsdom)
 *  → onCancel. Cancel/Escape return focus to the trigger; on confirm the caller moves focus (board h2, or the
 *  'No boards yet' heading). Cleanup close() never calls onCancel. aria-labelledby title, aria-describedby message. */
export function ConfirmDialog(props: ConfirmDialogProps): ReactNode
// components/boards
export const MAX_BOARD_NAME_LENGTH = 60
export const BOARD_NAME_LENGTH_MESSAGE = 'Board name must be 1–60 characters'
export function validateBoardName(rawName: string): Result<string>   // trims; errorCode 'BOARD_NAME_LENGTH'
export function resolveOpenBoard(boards: Board[], openBoardId: string | null): Board | undefined
export function buildSampleBoardRows(today: LocalDate, createId: () => string): BoardContentRows // pure
export function BoardsShell(props: { renderOpenBoard: (openBoard: Board) => ReactNode }): ReactNode
// entry
export async function startLanesSession(databaseName: string, today: LocalDate): Promise<LanesDatabase>
export function LanesApp(props: { database: LanesDatabase }): ReactNode
```
`BoardsShell`: renders nothing while loading (never flashes 'No boards yet'); empty list → `BoardsEmptyState`; else
toolbar, `<h2>` open board name, `renderOpenBoard(openBoard)`. F2 plugs its columns view in through `renderOpenBoard`
in `lanes-app.tsx`, so `components/boards` never imports `components/columns`. F6 uses `BoardContentRows` as its replace unit.

## Reconciled with the screen spec (sprint-plan, step 3.3; the screen spec wins)
- AC-2 "has no columns" is checked in the database and by the absence of column regions (F2 replaces the sentence).
- **New board** opens a **form dialog** titled "New board" with field label "Board name" and buttons "Cancel" /
  "Create board" (not an inline form labelled 'New board name'). Rename stays inline: field "Board name" (visually
  hidden label), "Save", "Cancel". Only one of the two is open at a time.
- **Delete dialog**: title "Delete board?", body "“{name}” and all its columns, cards, labels and checklist items will be
  deleted. This can't be undone.", buttons "Cancel" and "Delete".
- **Error messages**: the message element has `role="alert"` and is linked to the field with `aria-describedby`
  (screen spec updated to match). Storage failure: "Couldn't save. Try again."
- **No boards**: top bar shows brand only, so exactly one "New board" button exists.

## Tests to write (test-designer)
| AC | Kind | File |
|---|---|---|
| AC-1 | integration | `src/start-lanes-session.test.tsx` — start with '2026-03-10', render LanesApp; one 'Product launch' board open (h2 + selected option); ≥3 columns, ≥3 labels, ≥1 checklist item; card due '2026-03-09' not in the last column; a column over its limit; second start → still one board |
| AC-2 | e2e | `tests/boards-create.spec.ts` |
| AC-3 | unit | `src/components/boards/board-name-rules.test.ts` |
| AC-4 | e2e | `tests/boards-rename-switch.spec.ts` |
| AC-5 | e2e | `tests/boards-delete.spec.ts` |
| AC-6 | e2e | `tests/boards-delete-last.spec.ts` |
Change `src/lanes-app.test.tsx` (test database) and `lanes-database.test.ts` (version 2, six tables); `tests/seed.spec.ts` stays.

## Test setup choices
- Vitest: one database per test (`lanes-test-${crypto.randomUUID()}`), closed and `Dexie.delete`d in `afterEach`;
  `<LanesApp database={db} />` (no module singleton); `findBy…` / `waitFor` after renders and writes.
- jsdom has no `HTMLDialogElement.showModal/close`: `src/test-setup.ts` adds a polyfill (showModal sets `open`,
  close removes it and dispatches `close`). F2 and F6 rely on it.
- Today: integration passes a LocalDate; e2e uses `page.clock.setFixedTime(new Date('2026-03-10T12:00:00'))` before `goto`.
- E2e helpers: `tests/helpers/lanes-indexeddb.ts` (+ `tests/helpers/Claude.md`) with `readLanesRows(page, table)` and
  `putLanesRows(page, table, rows)` using raw `indexedDB.open('lanes')` in `page.evaluate`; wait for the board h2 first;
  **reload after raw writes** (liveQuery does not see outside writes). Fixture `tests/helpers/second-board-rows.ts`:
  full second board with fixed ids (`e2e-b2…`), position 1, does not write `openBoardId`.
- Selectors: combobox 'Board'; `exact: true`; dialog buttons in `getByRole('dialog')`; en dash; never restart Docker.

## Tasks
- T1 (M) Dexie schema v2, row types and row ids — `lanes-database.ts`, `lanes-rows.ts`, `row-ids.ts`, `index.ts`
- T2 (S) Local-date helpers and shared Result type — `services/local-dates/*`, `services/results/*`
- T3 (M) Board queries (create/rename/delete cascade) and open-board settings — `board-queries.ts`, `open-board-settings.ts`
- T4 (S) Database React context and live-query hook — `lanes-database-context.tsx`, `use-live-database-query.ts`
- T5 (S) Board name rule and open-board choice — `board-name-rules.ts`, `open-board-choice.ts`
- T6 (M) Sample 'Product launch' board, seeded once — `components/boards/sample-board-content.ts`, `build-sample-board-rows.ts`; `services/database/sample-board-seeding.ts` (services never import components)
- T7 (S) Shared in-page confirm dialog — `services/dialogs/*`
- T8 (M) New board dialog, inline rename form (keyed by board id), switcher, delete dialog, empty state — `components/boards/new-board-dialog.tsx`, `rename-board-form.tsx`, other `*.tsx`
- T9 (M) Boards shell and toolbar, `index.ts`, `Claude.md`
- T10 (S) Wire app start, seeding with today, app shell, tokens and `.visually-hidden` — `start-lanes-session.ts`, `main.tsx`, `lanes-app.tsx`, `lanes-app.module.css`, `global-theme.css`
- T11 (S) Glossary (Board invariant, code constructs, term "Open board"), e2e-flows, folder notes

## Second opinion (gemini-4-argon; kimi-k3.1-pro rate-limited)
All applied: empty-columns sentence; dialog focus and jsdom Escape; live-query deps, one query; get+put rename,
DST-safe dates; T8 split, seeding in services; isolation fine (e2e opens 'lanes' unversioned, Vitest deletes its db).
