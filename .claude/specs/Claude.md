# Specs Index

The rules every agent in this repo follows when it reads, plans, builds, tests,
names, documents or tidies code. Each file covers one topic.

`/sprint-zero` copied these from its templates and adapted them to this stack.
Edit them here as the project's rules change.

## Files

- `glossary.md` — **start here**: product words → code (types, tables, routes)
- `architecture.md` — services vs components, and which way dependencies point
- `folder-structure.md` — where each kind of file goes
- `code-guidelines.md` — file size limits, simplicity, formatter and linter rules
- `code-locality.md` — keep related code together so it is quick to find
- `type-safety.md` — type annotation rules
- `naming-conventions.md` — descriptive names; file and function casing for this stack
- `design-by-contract.md` — preconditions, postconditions, invariants, error format
- `testing-guidelines.md` — unit, integration and e2e tests; the commands that run them
- `planning-guidelines.md` — acceptance criteria, browser checks, parallel streams
- `development-guidelines.md` — the write → check → fix loop, sprint tasks, cleanup
- `documentation-guidelines.md` — rules for `Claude.md` files and other docs
- `e2e-flows.md` — how flows are recorded; `e2e-flows/` holds one flow file per domain
- `context-exclusions.md` — paths agents must not read or glob
- `worktree-hygiene.md` — one worktree per item; remove merged ones
