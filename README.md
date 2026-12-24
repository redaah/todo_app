# Todo App

A small web page where one person keeps a list of things to do: see open and finished
tasks, add a task, tick it off when done. Tasks are saved in a SQLite file, so they
survive a restart. No account or sign-in.

**Try it:** https://todo.vaqcorp.com/ runs this same app inside your browser (see
`src/browser/`); your tasks stay on your device. After changing the app, run
`npm run build:browser` and commit `docs/` to update the site.

## Stack

TypeScript on Node 22 (`>=22.13 <23`, set in `package.json` `engines`), Hono, SQLite
(`node:sqlite`, plain SQL), server-rendered HTML. Runs in Docker Compose on port 3000.
To run the tests on your own machine, use a Node version in that range.

## Start

```bash
./init.sh
```

Builds and starts the app in Docker, waits until it is healthy, and checks
`http://localhost:3000/health`. Stop it with `docker compose down`.

## Test

```bash
npm ci
npx vitest run
npx eslint .
npx tsc --noEmit
npx prettier --check .
npx playwright test
```

`npx playwright test` needs the app running (`./init.sh` first). The e2e specs use that
app's real database file and leave a few test tasks in it (there is no delete yet). One
spec restarts the app container.

## Configuration

See `.env.example`: `APP_ENV`, `APP_PORT`, `DATABASE_URL` (path of the SQLite file).
The app creates the file and its folder if missing. If it cannot open the file (for
example a folder in the path is really a file, or the file is not SQLite), it prints
`Cannot open database at <path>` and the reason, then exits with code 1.

## Design decisions

See `.claude/adrs/` (one short record per lasting choice).

## For agents

Start with `.claude/CLAUDE.md`, then `.claude/specs/`. Work status lives in `roadmap/`.
