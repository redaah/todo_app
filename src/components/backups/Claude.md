# src/components/backups/

Backup: export every board to a JSON file and import one back. Import always replaces every
board, in one transaction, or changes nothing. Screen spec:
`roadmap/sprints/sprint-001/designs/F6-backup.md`; code design: `roadmap/designs/F6-code-design.md`.

## Files

- `index.ts` — public API: `BackupProvider`, `BackupButtons`, `BackupMessageBar`,
  `LanesExportRules` (type)
- `lanes-export-format.ts` — the file shape (`format: 'lanes-export'`, `version: 1`, boards
  in display order, no ids or positions), `LanesExportRules` (the six F1–F9 validators) and
  `MAX_LANES_EXPORT_BYTES` (20 MB size cap)
- `read-picked-lanes-export.ts` — `readPickedLanesExport`: reads a picked file and checks it.
  A file over the cap is never read; it and an unreadable file count as "not a Lanes export"
- `backup-copy.ts` — every message, the Replace dialog title (`describeBoardReplacement`) and
  "Backup imported: {n} boards." (`describeImportDone`)
- `build-lanes-backup.ts` — pure export: rows → file in display order, labels by name (case
  ignored), file name `lanes-backup-{today}.json`
- `parse-lanes-export.ts` — pure import check of the whole file; never throws; any problem →
  one `NOT_LANES_EXPORT` error with `context.path`. Board and label checks here
- `parse-lanes-export-columns.ts` — column, card and checklist item checks, and the small
  readers they share (`LanesExportRefusal` stays inside the checker)
- `lanes-export-to-rows.ts` — checked file → `BoardContentRows[]` with fresh ids and positions
- `use-backup-transfer.ts` — the state: export, check the picked file, count saved boards,
  ask (or not, with 0 boards), replace, one message, focus requests. A failure while counting
  or replacing ends in "Import failed; your boards are unchanged" and is logged
- `backup-context.tsx` — `BackupProvider` (holds the state, shows the Replace `ConfirmDialog`)
  and `useBackupTransfer`
- `backup-buttons.tsx` — "Export" (hidden with 0 boards), "Import", the hidden file input
  (`data-testid="import-file-input"`, value reset after each pick); carries out focus requests
- `backup-message-bar.tsx` — the bar under the top bar; `role="status"` and `role="alert"`
  are always in the page; success hides after 6 s (paused on hover or focus)
- `backups.module.css` — buttons, bar, dialog text
- Test helpers: `backup-test-app.ts`, `two-board-lanes-export.fixture.ts`,
  `lanes-tables-snapshot.fixture.ts`, `lanes-export-rules.fixture.ts`
- `*.test.ts(x)` — builder (AC-1), checker, rows, copy, round trip (AC-2), refusals (AC-3),
  confirm (AC-4), write failure (AC-5), messages and import states, count failure
  (`backup-import-count-failure.test.tsx`), size cap (`backup-import-size-limit.test.tsx`)

## Dependencies

- `services/database`, `services/dialogs`, `services/file-transfer` (through its `index.ts`;
  tests mock it), `services/local-dates`, `services/results`. Never imports other component
  folders: `src/lanes-export-rules.ts` passes the validators in.

## Conventions

- Card label names match the board's label names exactly after trimming (case counts).
- After Replace focus goes to the first imported board's heading; after a refusal, a failed
  count or write, Cancel or Escape it goes back to "Import".
- Files over 20 MB get the "This file is not a Lanes export" alert without being read, so a
  huge wrong file cannot freeze the tab.
