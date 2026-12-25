# F6: Export and import backup (code design)

By code-architect in sprint-plan (sprint 001), short form. Builds on the F1–F4 and F9 designs (none built yet).
Screen spec `F6-backup.md`; the "Reconciled" section at the end overrides placement, copy and behaviour above it.

## Approach
- **New folder `components/backups/`** (glossary term "Backup"): file format, export builder, import checker,
  file-to-rows step, provider, buttons, message bar. The format is a product rule, so it lives in a component.
- **Validators without component-to-component imports**: the checker takes a `LanesExportRules` object (six
  validators). New entry-level `src/lanes-export-rules.ts` builds it from the public `index.ts` of boards, columns,
  cards, labels and checklists; `lanes-app.tsx` passes it in. No rule copied or moved. `LABEL_COLOURS` and
  `isLocalDate` already live in services and are imported directly.
- **Card limit**: `null` ok; else `Number.isInteger(n)` and `validateColumnCardLimit(String(n))` passes (0, 1.5 fail).
  **Label names**: `validateLabelName(name, earlierLabelsOfThisBoard)`, so duplicates on one board are refused.
- **All or nothing**: the whole file is checked first; any problem → one `Result` error `NOT_LANES_EXPORT`
  (`context.path` for debugging), message 'This file is not a Lanes export'; nothing written, no dialog.
- **Replace** = `replaceAllBoards`: one Dexie rw transaction over all six tables: clear five, bulkAdd boards, labels,
  columns, cards, checklist items (last); `openBoardId` = first imported board, so F1's live shell shows it (AC-2);
  `sampleBoardSeeded` kept. Any failure rolls back; UI shows 'Import failed; your boards are unchanged'.
- **Export**: read five tables in one read transaction, then the pure builder sorts into display order (positions;
  labels by name ignoring case). File `lanes-backup-${formatLocalDate(new Date())}.json`, `JSON.stringify(file, null, 2)`.
  No ids or positions in the file: array order is the order.
- **Bytes in and out**: new service `services/file-transfer/` (`FileReader`; Blob URL + `<a download>`). No new package.
- **Placement**: F1's `BoardsShell` gains two required render props, `renderAppActions` (top bar, right end, before
  "New board", every state) and `renderAppMessages` (one bar under the top bar). `BackupProvider` wraps the shell in
  `lanes-app.tsx` and holds the import state, so buttons, message bar and dialog share it.

## Files
Create `src/components/backups/`: `lanes-export-format.ts`, `backup-copy.ts`, `build-lanes-backup.ts`,
`parse-lanes-export.ts`, `parse-lanes-export-columns.ts`, `lanes-export-to-rows.ts`, `use-backup-transfer.ts`,
`backup-context.tsx`, `backup-buttons.tsx`, `backup-message-bar.tsx`, `backups.module.css`, `index.ts`, `Claude.md`;
`src/services/database/all-boards-reading.ts`, `all-boards-replacing.ts`; `src/services/file-transfer/`
`read-file-as-text.ts`, `download-text-file.ts`, `index.ts`, `Claude.md`; `src/lanes-export-rules.ts`.
Modify: `services/database/index.ts` + `Claude.md`; F1's boards shell / top-bar file (two slots) +
`components/boards/Claude.md`; `src/lanes-app.tsx`, `src/Claude.md`; glossary (term Backup; invariant "import
replaces everything in one transaction or changes nothing"); `.claude/specs/e2e-flows.md`; `src/components/Claude.md`,
`src/services/Claude.md`.

## Interfaces
```ts
// components/backups/lanes-export-format.ts
export const LANES_EXPORT_FORMAT = 'lanes-export', LANES_EXPORT_VERSION = 1
export interface LanesExportFile { format: 'lanes-export'; version: 1; boards: LanesExportBoard[] }
export interface LanesExportBoard { name: string; labels: LanesExportLabel[]; columns: LanesExportColumn[] }
export interface LanesExportLabel { name: string; colour: LabelColour }           // sorted by name, case ignored
export interface LanesExportColumn { name: string; cardLimit: number | null; cards: LanesExportCard[] }
export interface LanesExportCard { title: string; description: string; dueDate: LocalDate | null
  labelNames: string[]; checklistItems: { text: string; done: boolean }[] }      // labelNames in labelIds order
export interface LanesExportRules { validateBoardName; validateColumnName; validateColumnCardLimit; validateCardTitle
  validateLabelName(raw: string, boardLabels: readonly Pick<Label, 'id' | 'name'>[]): Result<string>; validateChecklistItemText }
// backup-copy.ts
export const NOT_LANES_EXPORT_MESSAGE = 'This file is not a Lanes export'
export const IMPORT_FAILED_MESSAGE = 'Import failed; your boards are unchanged'
/** 'Replace your 3 boards with 2 boards from the file?'; 1 → 'board' on each side separately. */
export function describeBoardReplacement(savedBoardCount: number, fileBoardCount: number): string
// build-lanes-backup.ts (pure). Pre: F1 invariants (else throws 'Card label not found').
export function buildLanesBackup(rows: AllBoardRows, today: LocalDate): { fileName: string; file: LanesExportFile }
// parse-lanes-export.ts (pure, never throws). ok: normalised file (validator output, labelNames deduplicated;
// output built from named fields only). Also checks colour ∈ LABEL_COLOURS, isLocalDate(dueDate), typeof done boolean. error: 'NOT_LANES_EXPORT', NOT_LANES_EXPORT_MESSAGE, context { path }.
export function parseLanesExport(text: string, rules: LanesExportRules): Result<LanesExportFile>
// lanes-export-to-rows.ts (pure). Post: new ids; positions 0..n-1 per parent; labelIds resolved within the board.
export function buildRowsFromLanesExport(file: LanesExportFile, createId: () => string): BoardContentRows[]
// use-backup-transfer.ts + backup-context.tsx
export function BackupProvider(props: { rules: LanesExportRules; children: ReactNode }): ReactNode
export function useBackupTransfer(): { exportBackup(): Promise<void>; importFile(file: File): Promise<void>
  pendingQuestion: string | null; confirmReplacement(): Promise<void>  // ignores a second call while one runs
  cancelReplacement(): void; message: { kind: 'error' | 'success'; text: string } | null; dismissMessage(): void }
export function BackupButtons(props: { hasBoards: boolean }): ReactNode; export function BackupMessageBar(): ReactNode
// services/database
export interface AllBoardRows { boards: Board[]; columns: Column[]; cards: Card[]; labels: Label[]; checklistItems: ChecklistItem[] }
export function readAllBoardRows(db: LanesDatabase): Promise<AllBoardRows>      // one 'r' transaction
export function countBoards(db: LanesDatabase): Promise<number>
/** One 'rw' transaction over six tables (see Approach); [] deletes openBoardId. On reject: tables unchanged, error rethrown. */
export function replaceAllBoards(db: LanesDatabase, contents: readonly BoardContentRows[]): Promise<void>
// services/file-transfer
export function readFileAsText(file: Blob): Promise<string>
export function downloadTextFile(fileName: string, text: string, mimeType: string): void  // append <a>, click, remove; revoke after 1 s
// components/boards: BoardsShell gains renderAppActions(state: { hasBoards: boolean; focusOpenBoardHeading(): void })
//   and renderAppMessages(): ReactNode
```

## Markup contract (screen spec wins)
- Buttons "Export" and "Import" (visible text; icon-only with the same `aria-label` under 480px). "Export" hidden
  with 0 boards. One `<input type="file" accept=".json,application/json" hidden data-testid="import-file-input">`;
  "Import" clicks it; value reset to '' after each pick (same file twice fires `change`, AC-4).
- Message bar under the top bar: errors `role="alert"` until "Dismiss" or the next export/import; success
  `role="status"`, hides after 6s (paused on hover/focus).
- Dialog: F1's `ConfirmDialog`, title `describeBoardReplacement(...)`, body "All your current boards, with their
  columns, cards, labels and checklist items, will be deleted. This can't be undone.", "Cancel" (focused) and danger
  "Replace". Cancel/Escape change nothing; focus back to "Import".

## Tests to write
| AC | Kind | File and what it asserts |
|---|---|---|
| AC-1 | unit | `src/components/backups/build-lanes-backup.test.ts`: shuffled rows, two boards, limits 3 and null, descriptions, labels (labelIds order), due date and null, items (one done), today '2026-03-10' → file name and full `toEqual` (labels sorted by name, case ignored) |
| AC-2 | integration | `src/components/backups/backup-round-trip.test.tsx`: DB holds 'Old A', 'Old B'; import fixture, Replace → h2 and selected 'Board' option show the file's first board; `buildLanesBackup(await readAllBoardRows(db), '2026-03-10').file` toEqual the fixture; `sampleBoardSeeded` kept |
| AC-3 | integration | `src/components/backups/backup-import-refused.test.tsx`: `it.each` over 12 files ('hello'; no format; version 2; board-2 card title '   '; board-2 title of 200 chars; limit 0; 61-char column name; board-2 card naming a board-1-only label; colour 'pink'; due '2026-13-40'; done 'yes'; card naming 'urgent' for label 'Urgent') → exact alert; no dialog; six tables deep-equal the snapshot |
| AC-4 | integration | `src/components/backups/backup-import-confirm.test.tsx`: 3 saved boards, and separately 1; exact dialog title; Cancel → unchanged, no dialog; import again → dialog; Replace → only the file's boards; row counts equal the file's; no orphans |
| AC-5 | integration | `src/components/backups/backup-import-write-failure.test.tsx`: `db.checklistItems.hook('creating', () => { throw new Error('disk full') })`; Replace → alert 'Import failed; your boards are unchanged'; six tables equal snapshot; old h2 shown |
| AC-6 | e2e | `tests/backup-export-import.spec.ts`: context 1 adds 'Imported card' to 'Backlog'; `waitForEvent('download')` around "Export"; `suggestedFilename()` matches `/^lanes-backup-\d{4}-\d{2}-\d{2}\.json$/`; context 2: 'Product launch' without the card; `setInputFiles` on the test id; dialog 'Replace your 1 board with 1 board from the file?'; Replace → region 'Backlog' shows 'Imported card' |
| support | integration | `backup-messages.test.tsx`: export success "Backup exported." and failure (mocked `downloadTextFile`); 0 boards → no "Export", import writes with no dialog; Escape = Cancel, focus on "Import"; "Dismiss"; unreadable file → NOT_LANES_EXPORT alert; empty live region present with no message; `ConfirmDialog` busy disables both buttons |
| support | unit / integration | `parse-lanes-export.test.ts` (each rule; null/array top level; trimmed output; ' Urgent ' on label and card matches; 0-board file ok), `src/services/database/all-boards-replacing.test.ts` (openBoardId set or deleted; marker kept; rollback) |

Keep green: F1 `boards-*.spec.ts` (still one "New board" button), `start-lanes-session.test.tsx`; all F2–F9 tests.

## Test setup choices
- Vitest: F1's per-test database, `<LanesApp database={db} />`, dialog polyfill, `findBy…`/`waitFor`. Pick a file:
  `fireEvent.change(screen.getByTestId('import-file-input'), { target: { files: [new File([text], 'backup.json',
  { type: 'application/json' })] } })`.
- Fixtures (test-designer owns): `src/components/backups/two-board-lanes-export.fixture.ts` (full normalised file +
  `withFileChange(path, value)`), `lanes-tables-snapshot.fixture.ts` (five tables sorted by id, `settings` by key).
- AC-5: the hook throws on the last table written, so earlier writes already happened inside the transaction (a real
  partway failure); the per-test database is deleted afterwards.
- E2e: `APP_PORT=5174`, never restart Docker; `page.clock.setFixedTime(new Date('2026-03-10T12:00:00'))` before
  `goto('/')`; add the card with F3's form; `download.saveAs(test.info().outputPath('backup.json'))`; second context
  `browser.newContext({ baseURL: test.info().project.use.baseURL })`, closed in `finally`; `exact: true`.

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | Export file types, rules contract and copy | backups/lanes-export-format.ts, backup-copy.ts | S |
| T2 | Pure export builder with display order and file name | backups/build-lanes-backup.ts | M |
| T3 | Import checker over the whole file | backups/parse-lanes-export.ts, parse-lanes-export-columns.ts | M |
| T4 | Turn a checked file into board rows | backups/lanes-export-to-rows.ts | S |
| T5 | Read-all, count and one-transaction replace | services/database/all-boards-reading.ts, all-boards-replacing.ts, index.ts, Claude.md | M |
| T6 | File reading and download helpers | services/file-transfer/* | S |
| T7 | Backup provider, buttons, message bar, dialog; `ConfirmDialog` gains `tone?: 'danger'`, `busy?: boolean`, node `message` | backups/use-backup-transfer.ts, backup-context.tsx, backup-buttons.tsx, backup-message-bar.tsx, backups.module.css, index.ts, Claude.md, F1 confirm-dialog file | M |
| T8 | Top-bar slots, rules object, app wiring; move the provider stack to `src/app-providers.tsx` | F1 shell/top-bar file, boards/Claude.md, src/lanes-export-rules.ts, src/app-providers.tsx, src/lanes-app.tsx, src/Claude.md | M |
| T9 | Docs: glossary Backup, e2e flows, folder notes | .claude/specs/glossary.md, .claude/specs/e2e-flows.md, src/components/Claude.md, src/services/Claude.md | S |
Order: T1 first; T2–T6 any order; T7 needs T2–T6; T8 needs T7 and F1–F9; T9 last.

## Reconciled with the screen spec (overrides the above)
- With 0 saved boards the import writes at once, no dialog (architect: always ask). "Export" hidden with 0 boards.
- After Replace focus goes to the open board heading (`BackupButtons` calls the shell's `focusOpenBoardHeading` after Replace resolves; the shell focuses the h2 once it shows the new openBoardId, not after a fixed frame), and the
  bar says "Backup imported: 2 boards." ("1 board."); architect had focus on "Import" and a hidden status.
- Copy added by the spec: "Backup exported.", "Couldn't export. Try again.", "Dismiss", "Tip: export first to keep a copy.".
- A message bar under the top bar replaces the architect's alert next to the buttons, hence `renderAppMessages`.
- Assumed (unattended): validators injected through `src/lanes-export-rules.ts`; strict shape, extra keys ignored,
  no size limit; trimmed values stored; repeated label names on a card collapse; names match case-sensitively.

## Second opinion (haiku fallback; opencode models rate-limited)
Applied: (1) colour, due date and done checked, output from named fields only, 4 new refused rows; (2) focus waits for
the h2 of the new board; (3) `ConfirmDialog` extended (danger tone; busy disables both buttons, sets aria-busy, ignores
Escape); (4) `backup-messages.test.tsx` for spec states; (5) settings sorted by key; (6) late revoke; (7) provider
stack moves to `src/app-providers.tsx`; (8) names match exactly, written in the glossary, with a test; (9) matching
after trim; (11) a read error shows the NOT_LANES_EXPORT message; (13) live region always in the DOM.
Assumed (unattended): (10) 0 boards → no dialog (nothing to lose); (12) the dialog count may be stale if another tab
changes boards meanwhile (rare, accepted); the 6 s timer, hover pause and busy-while-reading are not tested.
