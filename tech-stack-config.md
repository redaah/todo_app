# Technology Stack Configuration — Lanes

Filled in before running `/sprint-zero --from product-definition.md tech-stack-config.md`.

---

## Backend

**Language:** typescript
**Version:** Node 22 (build and test tooling only; there is no backend server)
**Framework:** none — a static single-page app
**Package manager:** npm
**App port:** 5173 (Vite dev server, inside Docker)

---

## Database

**Primary:** none on a server — IndexedDB in the browser
**Version:** n/a
**Driver:** dexie
**ORM/Query Builder:** dexie
**Cache:** none

---

## Frontend (if web app)

**Framework:** react
**Build Tool:** vite
**CSS:** css-modules (plain CSS with custom properties for the light and dark themes)
**Drag and drop:** @dnd-kit (mouse, touch and keyboard)

---

## API

**Style:** none (no server API)
**Documentation:** none

---

## Authentication

**Method:** none
**Provider:** none

---

## Dev Tools

**Formatter:** prettier
**Linter:** eslint
**Test Runner:** vitest (with React Testing Library and fake-indexeddb)
**Type Checker:** tsc

---

## Infrastructure

**Container:** docker (the dev environment runs the Vite dev server)
**CI/CD:** github-actions (build the site and publish it to GitHub Pages)
**Hosting:** GitHub Pages, custom domain todo.vaqcorp.com
**Monitoring:** none

---

## MCP Servers

- [x] Playwright (browser tests; its test agents write and repair e2e tests)

---

## Notes

- Health check: there is no server, so the "health check" is a static file
  `public/health.json` containing `{"status":"ok"}`. The Docker healthcheck and `init.sh`
  request `http://localhost:5173/health.json` and expect status 200.
- Playwright runs against the app in Docker on port 5173.
- The production build must work when served as plain files from the site root
  (base path `/`), with a `CNAME` file for todo.vaqcorp.com in `public/`.
