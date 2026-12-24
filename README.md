# Lanes

A kanban board that lives in your browser. Make boards, add columns with card limits,
drag cards between them (mouse, touch or keyboard), and give cards labels, due dates
and checklists. A search and filter bar narrows the board. Everything is saved on your
device, so it works offline and needs no account. Export all boards to a JSON file and
import them back.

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

## Stack

React + Vite + TypeScript, IndexedDB via Dexie, drag-and-drop via @dnd-kit, CSS Modules.
Project rules live in `.claude/specs/`; the agent guide is `.claude/CLAUDE.md`.
