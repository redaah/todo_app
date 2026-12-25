# E2E flows — Backups

Format and template: `../e2e-flows.md`.

## Flow — Export a backup

- **Entry point:** the "Export" button at the top bar's right end (hidden with no boards)
- **Code index:**
  - `src/lanes-app.tsx:LanesApp` → `src/components/boards/boards-shell.tsx:BoardsShell`
    (`renderAppActions`) → `src/components/backups/backup-buttons.tsx:BackupButtons`
  - `src/components/backups/use-backup-transfer.ts:useBackupTransferState` (`exportBackup`)
  - `src/services/database/all-boards-reading.ts:readAllBoardRows`
  - `src/components/backups/build-lanes-backup.ts:buildLanesBackup`
  - `src/services/file-transfer/download-text-file.ts:downloadTextFile`
    (`lanes-backup-YYYY-MM-DD.json`)
  - `src/components/backups/backup-message-bar.tsx:BackupMessageBar` ("Backup exported.")
- **Integration test:** `src/components/backups/build-lanes-backup.test.ts`,
  `backup-round-trip.test.tsx`, `backup-messages.test.tsx`,
  `src/services/database/all-boards-reading.test.ts`
- **E2E test:** `tests/backup-export-import.spec.ts`

## Flow — Import a backup (replaces every board)

- **Entry point:** the "Import" button at the top bar's right end, then a file choice
- **Code index:**
  - `src/components/backups/backup-buttons.tsx:BackupButtons` (hidden file input)
  - `src/components/backups/use-backup-transfer.ts:useBackupTransferState` (`importFile`)
  - `src/components/backups/read-picked-lanes-export.ts:readPickedLanesExport` (20 MB cap,
    `lanes-export-format.ts:MAX_LANES_EXPORT_BYTES`) →
    `src/services/file-transfer/read-file-as-text.ts:readFileAsText`
  - `src/components/backups/parse-lanes-export.ts:parseLanesExport` ←
    `parse-lanes-export-columns.ts`, `src/lanes-export-rules.ts:LANES_EXPORT_RULES`
  - `src/components/backups/backup-context.tsx:BackupProvider` (replace confirm dialog,
    `src/services/dialogs/confirm-dialog.tsx:ConfirmDialog` with `busy`)
  - `src/components/backups/lanes-export-to-rows.ts:buildRowsFromLanesExport`
  - `src/services/database/all-boards-replacing.ts:replaceAllBoards`
  - `src/components/boards/boards-shell.tsx:BoardsShell` (`focusBoardHeading`)
  - `src/components/backups/backup-message-bar.tsx:BackupMessageBar`
    ("Backup imported: N boards." or the error)
- **Integration test:** `src/components/backups/parse-lanes-export.test.ts`,
  `parse-lanes-export-accepted.test.ts`, `lanes-export-to-rows.test.ts`,
  `backup-import-confirm.test.tsx`, `backup-import-refused.test.tsx`,
  `backup-import-write-failure.test.tsx`, `backup-messages-import.test.tsx`,
  `backup-import-count-failure.test.tsx`, `backup-import-size-limit.test.tsx`,
  `src/services/database/all-boards-replacing.test.ts`,
  `src/services/dialogs/confirm-dialog-tone-busy.test.tsx`
- **E2E test:** `tests/backup-export-import.spec.ts`
- **Notes:** a file that is not a Lanes export is refused before anything is written; a
  file over 20 MB is refused the same way without being read. With no saved boards the
  import writes at once without asking. The write is one transaction: it replaces
  everything or changes nothing. A failure while counting the saved boards or writing shows
  "Import failed; your boards are unchanged" and puts focus back on "Import".
