# src/components/boards/

Boards: create, rename, switch, delete, the sample 'Product launch' board, and the app's
top bar. Screen spec: `roadmap/designs/F1-boards.md`; code design: `roadmap/designs/F1-code-design.md`.

## Files

- `index.ts` — public API: `BoardsShell`, `buildSampleBoardRows`, `validateBoardName`
- `board-name-rules.ts` — 1–60 characters after trimming (`BOARD_NAME_LENGTH`)
- `open-board-choice.ts` — saved open board, else the first board by position
- `sample-board-content.ts` / `build-sample-board-rows.ts` — sample board data and the pure
  row builder (due dates are offsets from today)
- `boards-shell.tsx` — loads `{ boards, openBoardId }` in one live query; top bar, board
  header, board area (`renderOpenBoard`), empty state; moves focus after changes. Slots:
  `renderAppActions(AppActionsState)` (top bar right end, before 'New board') and
  `renderAppMessages()` (under the top bar), drawn in every state at the same tree position
  so focus inside them survives loading; `focusBoardHeading(boardId)` focuses a board's h2
  once it shows (used after an import)
- `board-header.tsx` — open board h2 with 'Rename board' / 'Delete board', or the rename form
- `boards-toolbar.tsx` — brand + h1 'Lanes', switcher, right group (`.topBarEnd`: app
  actions, divider, 'New board' hidden with no boards)
- `board-switcher.tsx` — native select labelled 'Board'
- `new-board-dialog.tsx` — form dialog; `SAVE_FAILED_MESSAGE` on a failed write
- `rename-board-form.tsx` — inline form, keyed by board id; Enter saves, Escape cancels
- `delete-board-dialog.tsx` — confirm, then one-transaction delete of the board's rows. While
  it runs the dialog is busy and a second click is ignored; a failed delete keeps the dialog
  open with "Couldn't delete. Try again." (`role="alert"`) and logs the error
- `boards-empty-state.tsx` — 'No boards yet' and the only 'New board' button
- `boards.module.css` (layout), `board-controls.module.css` (buttons, fields, switcher)
- `*.test.ts` — `board-name-rules.test.ts`; the delete failure test is
  `src/board-delete-failure.test.tsx` (it renders `LanesApp`)

## Dependencies

- `services/database` (queries, live query, settings), `services/dialogs`, `services/results`,
  `services/local-dates`. Never imports other components: `lanes-app.tsx` plugs the open
  board's content in through `renderOpenBoard` and the backup buttons/messages through
  `renderAppActions` / `renderAppMessages`.

## Conventions

- Errors: `role="alert"` under the field, `aria-invalid` + `aria-describedby` on the field.
- Focus after create/rename/delete: the board h2 (`tabIndex={-1}`); after deleting the last
  board: 'No boards yet'.
