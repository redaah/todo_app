# Lanes

A kanban board that lives in your browser. Make boards, add columns with card limits,
drag cards between them (mouse, touch or keyboard), and give cards labels, due dates
and checklists. A search and filter bar narrows the board. Everything is saved on your
device, so it works offline and needs no account. Export all boards to a JSON file and
import them back (import replaces every board and refuses files over 20 MB).

If the browser blocks storage (some private windows do), Lanes shows a short message
instead of a blank page.

Live site (once published): https://todo.vaqcorp.com/

## Start it

Needs Docker and Node 22.

```bash
npm ci
./init.sh
```

`./init.sh` builds and starts the dev server in Docker and waits until it answers.
Open http://localhost:5173. If port 5173 is already taken on your machine, pick another:
`APP_PORT=5174 ./init.sh`. Stop it with `docker compose down`.

## Test it

```bash
npm run test           # unit + integration (vitest)
npm run lint
npm run typecheck
npx playwright test    # e2e, after ./init.sh (prefix APP_PORT=... if you changed it)
```

## Build it

```bash
npm run build          # static site in dist/
```

## Publishing

Every push to `main` runs `.github/workflows/deploy-pages.yml` on GitHub Actions. It installs
with `npm ci`, then runs `format:check`, `lint`, `typecheck`, `test` and `build`; if any of
them fails, nothing is published. Otherwise it uploads `dist/` and publishes it to GitHub
Pages. You can also start it by hand from the Actions tab.

One-time setup on GitHub:

1. Settings → Pages → Source: **GitHub Actions**.
2. Settings → Pages → Custom domain: `todo.vaqcorp.com` (the `CNAME` file in the build is
   kept as a harmless copy; with Actions publishing, the setting is what counts).
3. DNS: a `CNAME` record from `todo.vaqcorp.com` to `<owner>.github.io`.
4. Check it: https://todo.vaqcorp.com/health.json answers `{"status":"ok"}`.

## Stack

React + Vite + TypeScript, IndexedDB via Dexie, drag-and-drop via @dnd-kit, CSS Modules.
Project rules live in `.claude/specs/`; the agent guide is `.claude/CLAUDE.md`.
