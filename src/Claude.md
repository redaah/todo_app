# src/

The Lanes single-page app (React + TypeScript), bundled by Vite.

## Files
- `main.tsx` — entry: opens the database, mounts `LanesApp` into `#root`
- `lanes-app.tsx` — root component (`LanesApp`) and `lanes-app.module.css`
- `config.ts` — `loadAppConfig()`: validates `APP_ENV` / `APP_PORT` (read by `vite.config.ts`)
- `global-theme.css` — light / dark colour custom properties (`prefers-color-scheme`)
- `test-setup.ts` — vitest setup: fake IndexedDB, jest-dom matchers, cleanup
- `*.test.ts(x)` — unit and integration tests next to the code

## Folders
- `services/` — shared code with no business rules (database access)
- `components/` — one folder per glossary term; business rules and UI

## Conventions
- Dependencies point `main.tsx → components → services`, never back.
- Files kebab-case; components PascalCase (`naming-conventions.md`).
- User text is plain text; `dangerouslySetInnerHTML` is banned by lint.
