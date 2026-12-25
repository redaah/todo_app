# E2E Flow Map

Lists every end-to-end flow in this product: where it starts, which code it runs
through, and which test drives it.

It answers three questions:
- **What code is live?** Code listed under some flow, plus the public API, is live.
  Anything else is a dead-code candidate.
- **Which flows are tested?** A flow whose test is `MISSING` has no e2e coverage.
- **What does a change affect?** Find the file in the code indexes below.

`/sprint-zero` seeds it with the health check. The `doc-syncer` agent (run by `/deploy`)
keeps it current as flows land.

---

## Format

One `## Flow — <name>` section per flow. Required fields:

- **Entry point** — where the flow starts: route, page, CLI command, event handler,
  scheduled job or public-API export.
- **Code index** — files and key symbols the flow runs through, in call order, written
  as `path:symbol`. Names follow `naming-conventions.md`.
- **Integration test** — the in-process test (app called without a network), or `MISSING`.
- **E2E test** — the test that hits the running app over real HTTP or in a real browser
  (Playwright, after `./init.sh`), or `MISSING`.

Optional: **Notes** for dynamic dispatch, reflection or outside callers.

Each file stays ≤ 150 lines: the flows live in `.claude/specs/e2e-flows/`, one file per
domain, listed below.

---

## Template

```markdown
## Flow — <verb + object, e.g. "Add a todo item">

- **Entry point:** `<path:symbol>` (<route | page | CLI | handler | job | public API>)
- **Code index:**
  - `<path:symbol>`
  - `<path:symbol>`
- **Integration test:** `<path>` (or `MISSING`)
- **E2E test:** `<path>` (or `MISSING`)
- **Notes:** <optional>
```

---

## Flows

- `e2e-flows/app-and-boards.md` — health check, open the app, create, rename, switch and
  delete boards
- `e2e-flows/columns.md` — add, rename, limit, reorder and delete columns
- `e2e-flows/cards.md` — add, move and edit cards; create, attach and detach labels
- `e2e-flows/due-dates-checklists.md` — set and clear a due date (overdue badge), add, tick
  and delete checklist items (tile progress)
- `e2e-flows/board-filters.md` — search and filter the open board's cards; card moves
  blocked while a filter is active
- `e2e-flows/backups.md` — export every board to a JSON file; import a file to replace them
