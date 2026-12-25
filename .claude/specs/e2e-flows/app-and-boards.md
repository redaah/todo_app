# E2E flows — App start and boards

Format and template: `../e2e-flows.md`.

## Flow — Health check

- **Entry point:** `public/health.json` (static file served at `GET /health.json`; no server)
- **Code index:**
  - `vite.config.ts:defineConfig` (dev server on `APP_PORT`, serves `public/`)
  - `src/config.ts:loadAppConfig`
  - `public/health.json`
- **Integration test:** `src/health.test.ts`
- **E2E test:** `tests/health.spec.ts`
- **Notes:** used by the compose healthcheck and `init.sh`.

## Flow — Open the app

- **Entry point:** `index.html` → `src/main.tsx:startLanesApp` (page `/`)
- **Code index:**
  - `src/main.tsx:startLanesApp`
  - `src/start-lanes-session.ts:startLanesSession`
  - `src/services/database/lanes-database.ts:openLanesDatabase`
  - `src/services/database/sample-board-seeding.ts:seedSampleBoardOnce`
  - `src/components/boards/build-sample-board-rows.ts:buildSampleBoardRows`
  - `src/lanes-app.tsx:LanesApp` → `src/components/boards/boards-shell.tsx:BoardsShell`
  - `src/show-startup-failure.ts:showStartupFailure` (only when the database cannot open)
- **Integration test:** `src/start-lanes-session.test.tsx`, `src/lanes-app.test.tsx`,
  `src/services/database/lanes-database.test.ts`, `src/show-startup-failure.test.ts`
- **E2E test:** `tests/seed.spec.ts`
- **Notes:** if IndexedDB is blocked (private window, blocked site data), the page shows one
  plain message asking to reload instead of staying blank.

## Flow — Create a board

- **Entry point:** 'New board' button (top bar or empty state) in `BoardsShell`
- **Code index:**
  - `src/components/boards/new-board-dialog.tsx:NewBoardDialog`
  - `src/components/boards/board-name-rules.ts:validateBoardName`
  - `src/services/database/board-queries.ts:createBoard`
- **Integration test:** `src/lanes-app.test.tsx`, `src/services/database/lanes-database.test.ts`
- **E2E test:** `tests/boards-create.spec.ts`

## Flow — Rename and switch boards

- **Entry point:** 'Rename board' button and the 'Board' select in `BoardsShell`
- **Code index:**
  - `src/components/boards/rename-board-form.tsx:RenameBoardForm`
  - `src/services/database/board-queries.ts:renameBoard`
  - `src/components/boards/board-switcher.tsx:BoardSwitcher`
  - `src/services/database/open-board-settings.ts:saveOpenBoardId`
- **Integration test:** `src/services/database/lanes-database.test.ts`
- **E2E test:** `tests/boards-rename-switch.spec.ts`

## Flow — Delete a board

- **Entry point:** 'Delete board' button in `BoardsShell`
- **Code index:**
  - `src/components/boards/delete-board-dialog.tsx:DeleteBoardDialog`
  - `src/services/dialogs/confirm-dialog.tsx:ConfirmDialog`
  - `src/services/database/board-queries.ts:deleteBoardWithContents`
  - `src/components/boards/boards-empty-state.tsx:BoardsEmptyState` (after the last board)
- **Integration test:** `src/services/database/lanes-database.test.ts`,
  `src/board-delete-failure.test.tsx`
- **E2E test:** `tests/boards-delete.spec.ts`, `tests/boards-delete-last.spec.ts`
- **Notes:** a failed delete keeps the dialog open with "Couldn't delete. Try again.";
  a second click while the delete runs is ignored.
