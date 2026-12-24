# src/browser

Runs the same app as `src/index.ts`, but inside a visitor's browser, for the GitHub Pages
site in `docs/`. `npm run build:browser` bundles it into `docs/sw.js`.

- `service-worker.ts` — the service worker (a script the browser runs between the site's
  pages and the network). It answers `/`, `/health` and `/tasks…` with `createApp`, one
  request at a time, and saves after every change. Other paths go to the network.
- `browser-sqlite-database.ts` — makes sql.js (SQLite built for browsers) look like the
  parts of `node:sqlite` the app uses, so the app code stays unchanged.
- `browser-database-storage.ts` — keeps the database file in IndexedDB (the browser's
  own storage), so tasks survive closing the tab.

Not part of the server build (`tsconfig.build.json` leaves this folder out).
