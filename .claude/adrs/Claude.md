# .claude/adrs/

Architecture decision records: one short file per lasting design choice, with why it was
made. Read the one that matches your area before changing it.

## Files
- `ADR-001-database-connection-and-component-sql.md` — `createApp(database)`, no global
  connection; each component owns its tables and SQL; tables made at start, no migrations
- `ADR-002-server-validates-form-input.md` — no `maxlength`/`required`; validate once at the
  route; 64 KiB body cap (413); unreadable body counts as a missing title
- `ADR-003-fail-loud-when-database-cannot-open.md` — `Cannot open database at <url>`,
  stderr and exit 1 at startup; no WAL
- `ADR-004-task-row-markup-contract.md` — row markup tests rely on; titles only as element text
- `ADR-005-e2e-specs-share-the-dev-app.md` — e2e uses the real dev app and file, `workers: 1`

## Conventions
- Name: `ADR-NNN-<topic>.md`, numbered after the highest one here
- Sections: Context, Decision, Consequences; a `Status:` line at the top
- Never rewrite an old decision: mark it `Superseded by ADR-NNN` and add a new one
