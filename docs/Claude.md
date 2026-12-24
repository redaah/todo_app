# docs

The public site, served by GitHub Pages at https://todo.vaqcorp.com/. It runs the real app
from `src/` inside each visitor's browser; each browser keeps its own private list.

- `index.html` — start page for a first visit. It switches on the service worker, then
  reloads into the app. Later visits never see it: the worker answers `/` itself.
- `sw.js`, `sql-wasm.wasm` — built by `npm run build:browser` from `src/browser/`. Do not
  edit them by hand; rebuild and commit them whenever the app changes.
- `demo/index.html` — the product page for the dev kit, with the live app in a frame and
  buttons that try the awkward cases.
- `CNAME` — tells GitHub Pages which web address to use. Keep it, or the address stops working.
- `.nojekyll` — tells GitHub Pages to serve the files as they are.

Left out of the Docker image. Prettier skips the built worker and the demo page.
