# F6 — Export and import backup
Figma: none (assumed: nobody to ask). Builds on `F1-boards.md` (tokens, top bar, buttons, ConfirmDialog, naming rule,
focus to the board h2) and the hidden `role="status"` region used by F2, F4 and F9. **No new tokens.**
Components: Button (ghost, icon-only, secondary, danger), ConfirmDialog, BackupControls (new: Export + Import buttons
and the hidden file input), BackupNotice (new: one message bar under the top bar). Reference: F1 top bar (brand,
switcher, "New board"). Changes: "Export" and "Import" join the right side of the top bar; a message bar can appear
under it; importing opens a Replace confirm dialog.

## Decisions (assumed, unattended)
- Assumed: **two plain buttons in the top bar, no menu.** Two actions don't need a menu, and both stay one click and one
  Tab stop away. Under 480px they become icon-only buttons with the same names, so tests find them at every width.
- Assumed: **import always replaces** (backlog note). No merge, no partial import. The whole file is checked first,
  then written in one go (all or nothing).
- Assumed: **errors stay until dismissed; success hides by itself.** A message that disappears before someone reads
  it is an accessibility bug, so errors never time out. Success messages are confirmations only, so they can fade.
- Assumed: **with 0 saved boards, import skips the dialog** (there is nothing to replace) and writes at once.
- Assumed: **"Export" is hidden when there are no boards** (same rule as F1 hiding rename/delete); "Import" stays, so
  someone with an empty app can still restore a backup.

## Top bar placement
- **Desktop (480px and wider)**: right side, in this order: "Export" (ghost, 16px download-arrow icon `aria-hidden`),
  "Import" (ghost, 16px upload-arrow icon `aria-hidden`), a 1px × 20px `--color-border` divider, then "New board"
  (primary, F1). Gap `--space-1` between the two ghost buttons, `--space-3` around the divider. The bar never wraps.
- **360px phone (under 480px)**: row 1 = brand, then on the right "Export" and "Import" as 40×40 icon-only ghost
  buttons (`aria-label` = `title` = "Export" / "Import", same icons), then "New board". Fits: brand ~90px + 2×40px +
  gaps + "New board" ~112px + 32px padding ≈ 330px. Row 2 = switcher (F1). `scrollWidth` stays 360.
- **No boards**: top bar shows brand, then "Import" only (ghost, still with text on desktop).

## Export
- Click "Export": the app builds the file and starts a download named `lanes-backup-YYYY-MM-DD.json` (local date, e.g.
  `lanes-backup-2026-03-10.json`). No dialog, no file picker of our own; the browser handles the save.
- While building (usually instant): "Export" disabled with `aria-busy="true"`, label unchanged.
- Success: message bar (success style) "Backup exported."; focus stays on "Export".
- Failure (building throws): message bar (error style) "Couldn't export. Try again.".

## Import control
- "Import" is a real `<button type="button">`; its accessible name is its visible text "Import" (icon-only under
  480px: `aria-label` "Import"). Clicking it calls `.click()` on a hidden file input.
- Hidden input: `<input type="file" accept=".json,application/json" hidden data-testid="import-file-input">`. The
  `hidden` attribute keeps it out of the Tab order and out of the accessibility tree, so the page has exactly one
  "Import" control. Tests use the Import button with Playwright's `filechooser` event, or `setInputFiles` on the test id.
- After every pick, reset the input's value to `""`, so picking the same file again fires `change` (AC-4 re-import).
- Picker closed with no file: nothing happens, no message, focus back on "Import".
- While reading and checking the file: "Import" disabled with `aria-busy="true"`, label unchanged. Any open message
  bar closes when a new import or export starts.
- File fails any check (not JSON, wrong `format`, `version` not 1, any field breaking an F1–F9 rule such as a blank
  or 121+ character card title, limit 0, 61-character column name, unknown label name): **no dialog**, message bar
  (error style) "This file is not a Lanes export", nothing written. Focus back on "Import".
- File passes: Replace dialog opens (or, with 0 saved boards, the write runs at once).

## Replace confirm dialog (F1 ConfirmDialog, danger)
- Native `<dialog>` with `showModal()`, `aria-labelledby` the title, `aria-describedby` the body. Width
  min(420px, 100vw − 32px); full width minus 16px margins on a phone (F1).
- **Title** (`<h2>`, 18px weight 650, wraps): `Replace your {n} boards with {m} boards from the file?`. Each count
  picks its own word: 1 → "board", else "boards". Examples: "Replace your 3 boards with 2 boards from the file?",
  "Replace your 1 board with 2 boards from the file?", "Replace your 2 boards with 1 board from the file?".
- **Body** (14px, `--color-text`): "All your current boards, with their columns, cards, labels and checklist items, will
  be deleted. This can't be undone." Second line, muted 13px: "Tip: export first to keep a copy."
- **Footer**, right-aligned: "Cancel" (secondary) then "Replace" (danger: `--color-danger` bg, `--color-on-danger`).
  Under 480px they share the row 50/50, 40px tall.
- **Focus**: starts on "Cancel" (the safe choice). Tab cycles Cancel ↔ Replace inside the dialog. Escape = Cancel.
  Backdrop click does nothing.
- **Cancel / Escape**: dialog closes, nothing changes, no message, focus back on "Import". Importing the same file
  again opens the dialog again.
- **Replace**: "Replace" disabled with `aria-busy="true"` (label unchanged), "Cancel" disabled; one transaction
  deletes every board, column, card, label and checklist item and writes the file's.
  - Success: dialog closes; the **first board in the file** opens; switcher lists the file's boards in file order;
    focus moves to the board h2 (`tabindex="-1"`, F1); message bar (success) "Backup imported: 2 boards." (singular
    "Backup imported: 1 board.").
  - Failure: dialog closes, every table stays as before; message bar (error) "Import failed; your boards are
    unchanged"; focus back on "Import".

## Message bar (BackupNotice)
- One bar at a time, directly under the top bar, above the board header, full width, inside the page flow (pushes
  content down; never covers the board). Padding `--space-2 --space-4`, 14px, `--radius-md` with `--space-2` margin
  `--space-4` sides, flex row: 16px icon `aria-hidden` + message (flex 1, wraps) + icon-only "×" 32×32 (40×40 under
  480px), `aria-label` = `title` = "Dismiss".
- **Error style**: `--color-danger-soft` bg, 1px `--color-danger` border, text `--color-text`, "!" circle icon in
  `--color-danger`. The message element has `role="alert"`. Stays until "Dismiss", or the next export or import.
- **Success style**: `--color-accent-soft` bg, 1px `--color-border` border, text `--color-text`, check-circle icon in
  `--color-accent`. The message element has `role="status"`. Hides after 6 seconds; the timer pauses while the
  pointer is over the bar or focus is inside it. "Dismiss" hides it early.
- The live region element is always in the DOM (empty when no message), so screen readers announce new text.
- Dismiss moves focus to "Import" if focus was on the bar; otherwise focus stays where it is.
- Icon + words carry the meaning; colour is never the only signal.

## Screen-reader announcements
- Export success: "Backup exported." (polite). Export failure: "Couldn't export. Try again." (assertive).
- Bad file: "This file is not a Lanes export" (assertive). Write failure: "Import failed; your boards are
  unchanged" (assertive).
- Replace dialog opening: the title and body are read (`aria-labelledby` / `aria-describedby`), then "Cancel, button".
- Replace success: focus on the h2 reads the board name, then "Backup imported: 2 boards." (polite).
- Busy buttons expose `aria-busy="true"` and `disabled`; their name never changes.

## Too much content
- 100 boards in the database or file: title reads "Replace your 100 boards with 250 boards from the file?" and wraps
  to two or three lines; counts use `tabular-nums`. Checking a large file keeps "Import" busy; the page never freezes
  for more than a moment (parse once, check in one pass).
- 60-character board names: never shown in F6 copy (counts only), so nothing ellipsizes.
- Long message on a 360px phone: the bar's text wraps; "Dismiss" stays top-right.

## Light / dark
Only F1 tokens, so the system setting switches everything. Error bar dark: #e6eaf0 text on #3a1a1c (≥10:1), icon
#f87171. Success bar dark: #e6eaf0 on #1e2a44, icon #7aa2ff. Danger "Replace" uses `--color-on-danger` (≥5.6:1 both).
Dark dialog keeps the F1 1px `--color-border` outline.

## Reduced motion
Dialog: F1 fade + 4px rise becomes instant (all motion tokens are 0ms). Message bar: normally fades in over
`--motion-base` and fades out over `--motion-fast`; under `prefers-reduced-motion: reduce` it appears and disappears
at once. The 6-second success timer still applies.

## Keyboard order
Top bar: board switcher → "Export" → "Import" → "New board" → message bar "Dismiss" (when shown) → board header (F1).
"Import" opens the system file picker (Enter or Space). Dialog: "Cancel" (initial focus) → "Replace"; Escape = Cancel.
Every control shows `--focus-ring` on `:focus-visible`.

## Copy (verbatim)
"Export", "Import", "Cancel", "Replace", "Dismiss", file name `lanes-backup-YYYY-MM-DD.json`,
"Replace your {n} boards with {m} boards from the file?" (1 → "board": "Replace your 1 board with 2 boards from the
file?"), "All your current boards, with their columns, cards, labels and checklist items, will be deleted. This can't
be undone.", "Tip: export first to keep a copy.", "This file is not a Lanes export", "Import failed; your boards are
unchanged", "Couldn't export. Try again.", "Backup exported.", "Backup imported: {m} boards." / "Backup imported:
1 board.". The three acceptance-test messages have no final full stop; keep them exactly as written.
