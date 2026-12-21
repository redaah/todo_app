# docs

The public demo page, served by GitHub Pages at https://todo.vaqcorp.com/.

- `index.html` — one self-contained page. Its todo app is a browser-only copy of the
  real one in `src/`: nothing is sent to a server or saved.
- `CNAME` — tells GitHub Pages which web address to use. Keep it, or the address stops working.
- `.nojekyll` — tells GitHub Pages to serve the files as they are.

Not part of the app: it is left out of the Docker image and of prettier.
