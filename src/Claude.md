# src/

The Lanes single-page app (React + TypeScript), bundled by Vite.

## Files

- `main.tsx` — entry: starts the session with today's local date, mounts `LanesApp` into `#root`;
  if the database cannot open, calls `showStartupFailure` instead
- `show-startup-failure.ts` — `showStartupFailure(rootElement, error)`: logs the error and
  replaces `#root` with one plain `role="alert"` message (`STARTUP_FAILED_MESSAGE`), so a
  blocked IndexedDB (private window, blocked site data) is not a blank page
- `start-lanes-session.ts` — `startLanesSession(databaseName, today)`: opens the database and
  seeds the sample board on the very first start (before React mounts)
- `lanes-app.tsx` — root component (`LanesApp({ database })`): database provider, backup
  provider, boards shell with the backup buttons and message bar in its top-bar slots, open
  board content (filter bar, "No cards match" banner, columns); styles in `lanes-app.module.css`
- `app-providers.tsx` — `OpenBoardProviders({ board, children })`: the per-board provider
  stack (labels, cards, filter, ...) wrapped around the open board's content
- `lanes-export-rules.ts` — `LANES_EXPORT_RULES`: the name/colour/limit validators from other
  components, handed to backups so components never import each other
- `board-filter-wiring.tsx` — joins the board filter to the rest: `WiredBoardFilterProvider`
  (today and F9's overdue rule, keyed by board id), `WiredBoardFilterBar` (board labels),
  `FilteredColumnCardList` (hides cards, blocks card moves while a filter is active)
- `config.ts` — `loadAppConfig()`: validates `APP_ENV` / `APP_PORT` (read by `vite.config.ts`)
- `global-theme.css` — design tokens (light / dark, reduced motion) and `.visually-hidden`
- `test-setup.ts` — vitest setup: fake IndexedDB, jest-dom matchers, `<dialog>` stand-in, cleanup
- `*.test.ts(x)` — unit and integration tests next to the code; at this level:
  `show-startup-failure.test.ts`, `board-delete-failure.test.tsx` (failed board delete keeps
  the dialog open), `lanes-app`, `start-lanes-session`, `config` and `health` tests

## Folders

- `services/` — shared code with no business rules (database, dialogs, dates, results)
- `components/` — one folder per glossary term; business rules and UI

## Conventions

- Dependencies point `main.tsx → components → services`, never back.
- Files kebab-case; components PascalCase (`naming-conventions.md`).
- User text is plain text; `dangerouslySetInnerHTML` is banned by lint.
