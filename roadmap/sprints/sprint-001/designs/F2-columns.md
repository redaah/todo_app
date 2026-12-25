# F2 — Columns with work limits
Figma: none (assumed: nobody to ask). Builds on `F1-boards.md`: same tokens, shell, buttons, input-with-error,
confirm dialog and naming rule. **No new tokens** (everything below maps to F1 tokens). Data: `Column` in `F1-code-design.md`.
Components: Button (ghost, icon-only, secondary, primary), text input with inline error, ConfirmDialog, empty state, new
ColumnActionsMenu (small popup menu), dnd-kit sortable (horizontal list). Reference: F1 board area (no columns yet).
Changes: the board area fills with a row of columns plus an add-column panel at the end.

## Board area layout
- Row of columns inside `<main>` (F1): `display: flex`, gap `--board-gap`, `align-items: flex-start`, padding `--space-4`,
  `overflow-x: auto` (only this area scrolls sideways). Height = rest of the viewport; columns never grow past it.
- Columns in `position` order, then the **add-column panel** as the last item of the row.
- Loading: render nothing until the live query answers (never flash the empty state).

## Column (`<section aria-labelledby="{h3 id}">`, so it is a region named by the column name)
- Width `--column-width` (288px), `flex: none`, `--color-surface-sunken` bg, `--radius-lg`, max-height 100% of the row,
  flex column. Dark mode adds a 1px `--color-border` outline (columns sit on `--color-background`).
- **Header** (min-height 44px, padding `--space-2`, gap `--space-1`, items centered), left to right:
  1. **Drag handle**: icon-only button (32×32 ghost; grip icon of 6 dots), `aria-label` = `title` = "Move column".
     `cursor: grab` (`grabbing` while dragging). It is the only place a column can be picked up.
  2. **Name**: `<h3>` 14px weight 650, `--color-text`, `flex: 1`, `min-width: 0`, up to 2 lines then ellipsis
     (`-webkit-line-clamp: 2`, `overflow-wrap: anywhere` for unbroken 60-char strings), `title` = full name.
  3. **Count pill**: 12px weight 500, `tabular-nums`, `--radius-pill`, padding `2px --space-2`, `--color-surface` bg,
     `--color-text-muted`. Text exactly: no limit → "3"; with limit → "3 / 5" (spaces around the slash). At limit
     ("5 / 5") stays neutral. Assumed: only *over* the limit warns, matching the backlog item.
  4. **Column actions**: icon-only button (horizontal "…" icon), `aria-label` = `title` = "Column actions",
     `aria-haspopup="menu"`, `aria-expanded`.
- **Over-limit state** (cards > limit, e.g. "6 / 5"): pill uses `--color-warning-soft` bg, `--color-warning` text (≥4.5:1
  both modes) and a 12px warning-triangle icon before the number (`aria-hidden`); a visually hidden sibling span reads
  "Over limit" (sibling, so the pill text stays exactly "6 / 5"); the pill's `title` = "Over limit". The column gets a
  2px warning top edge (`box-shadow: inset 0 2px 0 var(--color-warning)`). Shape (icon) + text, so colour is never the only signal.
- **Body slot** (for F3): `<div>` below the header, flex column, gap `--space-2`, padding `0 --space-2 --space-2`,
  `min-height: 96px` (an empty column is still a drop target), `overflow-y: auto` (100 cards scroll inside the column,
  thin scrollbar). F3 puts card tiles in it, then its add-card field at the bottom. F2 shows a plain list of card titles
  (`<ol aria-label="Cards in {column name}">`, 14px `--color-text`, `--space-2` gap) until F3 replaces it (reconciled).
  **Empty column** (0 cards): body shows centered muted 13px text "No cards yet" inside a 1px dashed `--color-border`
  box, `--radius-md`, 72px tall. F3 keeps this look above its add-card field.

## Column actions menu
- Popup below the button, right-aligned to it, kept inside the viewport; `--color-surface-raised`, `--radius-md`,
  `--shadow-md`, padding `--space-1`, min-width 180px, `role="menu"`; items `role="menuitem"`, 32px tall (40px under
  480px), 14px, 16px leading icon, padding `0 --space-3`, hover/active = sunken bg.
- Items in order: "Rename column", "Set limit", divider, "Delete column" (danger text, hover danger-soft bg).
- Keyboard: Enter / Space / ArrowDown on the button opens it and focuses the first item; ArrowUp/Down wrap, Home/End;
  Enter/Space choose; Escape closes and focuses the button; Tab or a click outside closes. Fade in `--motion-fast`.

## Rename (inline, like F1 board rename)
"Rename column" swaps the h3 for a form in the header (handle and pill hide while it is open): input with label
"Column name" (visually hidden), prefilled, text selected, 14px, full header width; below it "Save" (primary) and
"Cancel" (secondary). Enter = Save, Escape = Cancel. Blank or 61+ chars after trimming → inline error
"Column name must be 1–60 characters", old name kept. Success: trimmed name shown; focus to "Column actions".

## Set limit (inline panel under the header)
"Set limit" opens a panel between header and body (padding `0 --space-2 --space-2`): label "Card limit" (13px weight
500, visible), input 36px × 88px (`type="text"`, `inputmode="numeric"`, so "2.5", "1e1", "abc" reach the rule), prefilled
with the current limit or empty, text selected; "Save" (primary) and "Cancel" (secondary) on the same row; hint below
"Leave empty for no limit." (12px muted). The input's `aria-describedby` lists the hint, plus the error when shown.
Enter = Save, Escape = Cancel. Invalid ("0", "-1", "100", "2.5", "1e1", "abc") → error
"Limit must be a whole number from 1 to 99", saved limit unchanged. Empty → no limit (pill shows the count alone).
Success: panel closes, pill updates, focus to "Column actions". Only one rename or limit form is open on the page at a time.

## Delete
- **Column with cards**: "Delete column" opens ConfirmDialog. Title (h2) exactly `Delete column "Doing" and its 2 cards?`
  (straight quotes, as in the acceptance test; "its 1 card?" for one). Body: "This can't be undone." Buttons "Cancel"
  (secondary, initial focus) and "Delete" (danger). Cancel or Escape: nothing changes, focus back to "Column actions".
- **Empty column**: removed at once, no dialog.
- After a delete, focus moves to "Column actions" of the column now in its place (else the one before it, else the
  "Column name" field). A visually hidden `role="status"` region says "Column deleted.".

## Reorder (drag and drop, dnd-kit horizontal sortable)
- Pointer: drag starts after 4px of movement. Touch: press-and-hold 200ms (5px tolerance), so swiping still scrolls.
- **Lifted column**: drawn in a drag overlay at full size, `--shadow-lg`, rotated 1deg, `cursor: grabbing`; its menu closes.
- **Drop placeholder**: the column's slot keeps its width and height, contents hidden, 2px dashed `--color-border-strong`
  outline, `--color-background` fill, `--radius-lg`. Other columns slide aside with `--motion-base` `--ease-out`.
- Reduced motion: no rotation, no sliding (columns jump into place). The row auto-scrolls near its edges.
- **Keyboard**: focus handle → Space (or Enter) picks up, ArrowLeft/ArrowRight move one place, Space/Enter drops,
  Escape cancels (column returns). Lifted look is the same as for the mouse; the handle keeps `--focus-ring`.
- Screen-reader instructions (dnd-kit `screenReaderInstructions`): "To move a column, press Space or Enter. Use the
  left and right arrow keys to move it. Press Space or Enter to drop it, or Escape to cancel."
- Announcements (N = position, T = number of columns):
  pick up "Picked up column Doing. Position 2 of 5." · move "Column Doing is now at position 1 of 5." ·
  drop "Column Doing dropped at position 1 of 5." · cancel "Move cancelled. Column Doing is back at position 2 of 5."
- A failed save puts the order back and the status region says "Couldn't save. Try again."

## Add-column panel (last item of the row)
Width `--column-width`, `flex: none`, 1px dashed `--color-border-strong`, `--radius-lg`, transparent bg, padding
`--space-3`. A `<form>`: label "Column name" (13px weight 500, visible), input 36px full width (empty, no placeholder),
then "Add column" (secondary, full width, leading "+" icon `aria-hidden`). Enter submits. Blank or 61+ chars after
trimming → error "Column name must be 1–60 characters", typed text kept, nothing added, focus stays in the field.
Success: trimmed name added as the last column, field cleared and still focused, row scrolls so the panel stays in view
(smooth unless reduced motion). Storage failure under any field: "Couldn't save. Try again."

## Empty board (replaces F1's "This board has no columns yet.")
Empty-state pattern centered in the board area: 40px muted outline icon (three columns), `<h3>` (20px weight 650; h3
because it sits under the board h2) "No columns yet", muted sentence "Add a column for each step of your work, like
To do, Doing and Done." Below it, the same add-column form ("Column name", "Add column", but "Add column" is
primary here) replaces the row panel, so the page has exactly one "Column name" field. After the first column is
added, the normal row shows and focus stays in the panel's field.

## Too much content
- 60-char names: 2 lines then ellipsis, full name in `title` and in every announcement and dialog title.
- Many columns (20+): the row scrolls sideways with a thin scrollbar; header and page never scroll sideways.
- 100 cards: the column body scrolls; header and count stay put. Counts up to "100 / 99" fit the pill.

## 360px phone
Columns and panel `min(var(--column-width), 100vw - 48px)` so the next one peeks; `scroll-snap-type: x mandatory`
on the row, `scroll-snap-align: start` on each column (F1). Handle, actions and form buttons are 40px. Menu stays inside
the viewport. Dialog full width minus 16px. `document.documentElement.scrollWidth` stays 360.

## Light / dark
All colours come from F1 tokens, so the system setting switches them. Dark: columns get a 1px `--color-border`
outline; the drag overlay uses the dark `--shadow-lg` (with outline).

## Copy (verbatim; en dash U+2013 in ranges)
"Move column", "Column actions", "Rename column", "Set limit", "Delete column", "Column name", "Save", "Cancel",
"Card limit", "Leave empty for no limit.", "Limit must be a whole number from 1 to 99", "Column name must be 1–60 characters",
"Add column", "No cards yet", "Over limit", `Delete column "Doing" and its 2 cards?` / `… its 1 card?`, "This can't be undone.",
"Delete", "Column deleted.", "No columns yet", "Add a column for each step of your work, like To do, Doing and Done.",
"Couldn't save. Try again.", count formats "3" and "3 / 5", plus the drag instructions and announcements above.

## Keyboard order
Board header (F1) → each column left to right: "Move column" → "Column actions" → open rename/limit form
(input → Save → Cancel) → body (F3 cards, then add-card field) → next column … → "Column name" → "Add column".
Menu items are reached with arrows, not Tab. Every control shows `--focus-ring` on `:focus-visible`.
