# tests/helpers/

Shared code for the Playwright specs in `tests/`. Test setup only: no product code, and
implementers do not edit these files.

## Files

- `lanes-indexeddb.ts` — read and write the running app's `lanes` IndexedDB database from a page
  (`readLanesRows`, `readLanesContentRows`, `putLanesContentRows`)
- `second-board-rows.ts` — `SECOND_BOARD_ROWS`: a full second board ('Team offsite') with fixed ids
- `open-lanes-app.ts` — `openLanesAppOnBoard` (fixed clock 2026-03-10 12:00, opens '/') and `expectOpenBoard`
- `column-board-rows.ts` — `buildColumnBoardRows({ columns })`: board 'Columns test' (position 1) with fixed
  `e2e-f2-…` ids for columns, cards and checklist items; `toColumnSeedId(n)`
- `column-board-page.ts` — `openColumnBoard` (seed, reload, pick 'Columns test'), column locators
  (`findColumnRegion`, `findColumnHeadings`), `chooseColumnAction`, `readSavedBoardColumns`,
  `findColumnWithOpenField` (the column whose rename or limit field is open), `pickUpColumnByKeyboard`
- `card-drag-gestures.ts` — card tiles (`readColumnCardTitles`, `findCardTile`), points (`findPointInBox`,
  `findVisibleCentre`, `ScreenPoint`), drags (`dragCardByMouse`, `pickUpCardByKeyboard`) and
  `waitForPaintedFrames` (two animation frames, instead of sleeps)
- `card-touch-drag.ts` — the 360px phone steps: `dragCardByTouch` (hold until the card lifts, then move;
  Chromium only, through CDP) and `scrollBoardSoColumnStartsAt` (scroll the board sideways to a column)
- `card-editor-page.ts` — the card editor (F4): `findCardEditor` (dialog 'Edit card'), `openCardEditorByClick`,
  `findCardEditorParts` (Title, Description, Save, Cancel, Close inside the dialog), `readSavedCard` (one card row by id)
- `card-meta-page.ts` — due dates and checklists (F9): `NEW_YORK_TODAY_MOMENT` (2026-03-10 11:00 in New York, use
  with `timezoneId`), `findCardListItem` (a card's `<li>` by CSS, works while the modal makes the board inert),
  `findDueDateField`, `findChecklistSection`, `addChecklistItemInEditor`, `readSavedChecklist`, `readBrowserNow`
- `openLanesAppOnBoard` and `openColumnBoard` take an optional fixed moment (default 2026-03-10 12:00,
  `E2E_TODAY` inside `open-lanes-app.ts`)

## Conventions

- Open the app and wait for the board heading (or 'No boards yet') before touching the database.
- Reload the page after raw writes: the app's live queries do not see outside writes.
- Fixture rows use fixed `e2e-…` ids and never write `settings`.
- The helpers hard-code the database name `lanes` and the store names (`boards`, `columns`, `cards`,
  `labels`, `checklistItems`, `settings`) and the fixture hard-codes the row fields. Change them
  together with the Dexie schema in `src/services/database/`.
