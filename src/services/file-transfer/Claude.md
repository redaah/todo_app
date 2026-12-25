# src/services/file-transfer/

Moves text in and out of the browser as files: reads a file the user picked and starts a
download. No business rules and no new package.

## Files

- `index.ts` — public API: `readFileAsText`, `downloadTextFile`
- `read-file-as-text.ts` — `FileReader` as a promise; rejects when the file cannot be read
- `download-text-file.ts` — Blob URL on a temporary `<a download>`, clicked and removed;
  the URL is revoked one second later

## Used by

- `components/backups/` (export and import)

## Conventions

- Import through `index.ts` only: tests mock this module (jsdom has no Blob URLs).
