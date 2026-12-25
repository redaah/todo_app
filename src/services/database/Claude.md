# src/services/database/

Owns the browser database: IndexedDB through Dexie. Everything Lanes saves lives here.

## Files

- `index.ts` — public API (read first): `openLanesDatabase`, `LanesDatabase`,
  `LANES_DATABASE_NAME`, `LABEL_COLOURS`, row types (not `LanesSetting`), `createRowId`,
  board queries, open board settings,
  `LanesDatabaseProvider`, `useLanesDatabase`, `useLiveDatabaseQuery`, `seedSampleBoardOnce`,
  column queries, `deleteColumnWithCards`, `readBoardColumnsAndCards`, card queries,
  card details queries, label queries, checklist queries, `readBoardChecklistProgress`,
  `readAllBoardRows`, `countBoards`, `replaceAllBoards`, `AllBoardRows`
- `lanes-database.ts` — the Dexie class and its schema versions (v2: six tables)
- `lanes-rows.ts` — row types (`Board`, `Column`, `Card`, `Label`, `ChecklistItem`,
  `LanesSetting`, `BoardContentRows`) and `LABEL_COLOURS`, with their invariants
- `row-ids.ts` — `createRowId()`: 32 random hex characters
- `board-queries.ts` — `listBoards`, `createBoard`, `renameBoard`, `deleteBoardWithContents`
- `column-queries.ts` — `addColumnToBoard`, `updateColumnSettings` (name and/or limit,
  checked), `moveColumnToPosition` (RangeError outside the board; renumbers)
- `card-queries.ts` — `addCardToColumn` (last in the column), `moveCardToPosition` (one
  transaction; renumbers both columns; RangeError outside the column; ignores the card limit)
- `card-details-queries.ts` — `readCardEditorContext` (card plus its column name),
  `updateCardDetails` (title, description, due date, labels in one transaction; labels must be
  on the card's board; 'Invalid due date' unless null or a real 'YYYY-MM-DD'); `CardDetailsChanges`
- `label-queries.ts` — `readBoardLabels` (name order, case ignored), `createBoardLabel`
  (re-checks the name inside the transaction; never attaches the label to a card)
- `checklist-queries.ts` — `readCardChecklistItems` (position order), `addChecklistItem`
  (re-checks 1–200 characters; last on the card), `setChecklistItemDone`, `deleteChecklistItem`
  (one transaction; renumbers the card's other items)
- `board-checklist-progress.ts` — `readBoardChecklistItems` (card id → items in position
  order, one read for the board; the tiles and the card editor share it),
  `summarizeChecklistProgress`, `readBoardChecklistProgress`: card id → `{ done, total }`
  for one board (cards with no items left out)
- `column-deletion.ts` — `deleteColumnWithCards`: checklist items, cards, column, renumber
- `board-columns-reading.ts` — `readBoardColumnsAndCards`: a board's columns and cards in
  one read, for the live board view
- `row-positions.ts` — `renumberRowPositions`: positions 0..n-1, returns changed rows only
- `open-board-settings.ts` — read, save and clear the `openBoardId` setting
- `all-boards-reading.ts` — `readAllBoardRows` (every content row in one read transaction, for
  the backup export), `countBoards`; `AllBoardRows`
- `all-boards-replacing.ts` — `replaceAllBoards`: backup import; one `rw` transaction over all
  six tables clears the content tables, adds the new rows (checklist items last), opens the
  first new board, keeps `sampleBoardSeeded`; any failure rolls everything back
- `sample-board-seeding.ts` — `seedSampleBoardOnce`: saves the sample board once, ever
- `lanes-database-context.tsx` — React context that hands the open database to components
- `use-live-database-query.ts` — Dexie `liveQuery` as a hook; `undefined` while loading
- `lanes-database.test.ts` — schema and board query tests in fake IndexedDB
- `column-queries.test.ts`, `column-deletion.test.ts` — column query tests
- `card-queries.test.ts`, `card-queries-refusals.test.ts` — card query tests
- `card-details-queries.test.ts`, `label-queries.test.ts` — card editor and label query tests
- `checklist-queries.test.ts`, `checklist-add-refusals.test.ts` — checklist query tests
- `board-checklist-progress.test.ts`, `card-due-date-save.test.ts` — tile progress, due date save
- `all-boards-reading.test.ts`, `all-boards-replacing.test.ts` — backup read-all and replace

## Dependencies

- `dexie`. Used by `src/start-lanes-session.ts` (opened and seeded at startup) and components.

## Conventions

- A feature that stores data adds `this.version(n).stores({...})` with the next number
  (never edit an old version) and an upgrade if data must move.
- Components call exported query functions, never `indexedDB` or a Dexie table directly.
- A change that touches several rows runs in one `rw` transaction (all or nothing).
- Positions are 0..n-1 with no gaps; renumber after a delete.
- Settings: `sampleBoardSeeded` is never deleted; `openBoardId` is cleared with the last board.
- Tests use a unique database name and delete it in `afterEach`.
