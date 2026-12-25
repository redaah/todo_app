# tests/

Playwright e2e tests (the `testDir` in `playwright.config.ts`). They run in a real
browser against the app started by `./init.sh`; they do not start it themselves.

## Files

- `health.spec.ts` — `/health.json` answers `{"status":"ok"}` over real HTTP
- `seed.spec.ts` — seed for the Playwright test agents: opens `/`, checks the "Lanes" heading
- `boards-create.spec.ts` — F1 AC-2: New board dialog, blank name refused, trimmed name kept after reload
- `boards-rename-switch.spec.ts` — F1 AC-4: inline rename, switcher, blank rename refused, Escape cancels
- `boards-delete.spec.ts` — F1 AC-5: delete dialog, Cancel changes nothing, Delete removes only that board's rows
- `boards-delete-last.spec.ts` — F1 AC-6: deleting the last board shows 'No boards yet'; the sample never returns
- `columns-add.spec.ts` — F2 AC-1: add-column field, blank and 61-char names refused, trimmed name added last, empty board
- `columns-reorder.spec.ts` — F2 AC-4: keyboard move, mouse drag, Escape, reload; cards stay in their columns
- `columns-reorder-announcements.spec.ts` — F2 AC-4: drag handle instructions and screen-reader announcements
- `columns-delete.spec.ts` — F2 AC-5: delete dialog for a column with cards, Cancel/Escape, instant delete of an empty column
- `columns-edit.spec.ts` — F2 AC-6: rename (blank refused, padded saved) and set/refuse/clear the card limit, with reloads
- `cards-add.spec.ts` — F3 AC-1: add-card field, padded title added last and kept after reload; blank refused
- `cards-move-mouse.spec.ts` — F3 AC-3: mouse drag between two cards and into an empty column, reload; drop outside cancels
- `cards-move-keyboard.spec.ts` — F3 AC-4: Space/arrows/Space moves, Enter drops, Escape cancels, Enter never lifts, reload
- `cards-move-save-error.spec.ts` — F3 AC-4: card writes made to fail in IndexedDB; the move goes back, "Couldn't save. Try again."
- `cards-move-announcements.spec.ts` — F3 AC-4: card tile name, instructions and screen-reader announcements
- `cards-move-touch.spec.ts` — F3 AC-5: touch drag on a 360×740 phone, add-card field on screen, no sideways page scroll
- `built-site-preview.spec.ts` — F7 AC-4: the production build served by `npm run preview` shows 'Lanes' with no console errors
- `start-built-site-preview.ts` — helper for that spec: builds into a temp folder and starts its own preview on a free port
- `helpers/` — raw IndexedDB access, the second-board fixture, the fixed e2e clock (see `helpers/Claude.md`)

## Conventions

- File names: `<flow>.spec.ts`. Query by role and visible text.
- Run: `npx playwright test` (prefix `APP_PORT=...` if `init.sh` used another port).
- Exception: `built-site-preview.spec.ts` starts its own preview server on a free port and
  never touches the Docker app or `dist/`.
- The healer agent may fix selectors, waits and setup only — never assertions.
- Each IndexedDB-backed test starts from a fresh browser context (Playwright default).
