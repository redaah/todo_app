# src/services/dialogs/

Shared in-page dialogs built on the native `<dialog>` element (`showModal()`: focus is
trapped and Escape cancels). No business rules: callers pass the copy.

## Files

- `index.ts` — public API: `ConfirmDialog`, `useModalDialog`, `dialogShellStyles` (shared
  dialog shell and button classes)
- `confirm-dialog.tsx` — title, message, Cancel + danger confirm; focus starts on Cancel.
  `busy` disables both buttons and ignores Escape while the caller's write runs
- `use-modal-dialog.ts` — `showModal()` on mount, first focus, Escape/Cancel, focus return;
  form dialogs (New board) build on it
- `dialog-shell.module.css` — dialog width, backdrop, rise animation, footer and buttons

## Used by

- `components/boards/` (Delete board, and the New board form dialog via `dialogShellStyles`)

## Conventions

- Mount a dialog only while it is open; it calls `showModal()` on mount.
- Cancel and Escape give focus back to the element focused before it opened. After a
  confirm, the caller moves focus (for example to the board heading).
- Escape is handled on `keydown` too, because jsdom has no native cancel event;
  `src/test-setup.ts` stands in for `showModal()` / `close()` in tests.
