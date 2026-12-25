# F3 — Add and move cards
Figma: none (assumed: nobody to ask). Builds on `F1-boards.md` (tokens, buttons, input with inline error, naming rule)
and `F2-columns.md` (column, body slot, "No cards yet" box, drag look, announcement style). **No new tokens.**
Data: `Card` in `F1-code-design.md`; drag service and kinds in `F2-code-design.md` ("Reconciled").
Components: CardTile (new), AddCardForm (new), text input with inline error, Button (secondary), dnd-kit sortable
(multi-list, kind `'card'`). Reference: F2 column with its plain `<ol>` of titles. Changes: the plain list becomes
card tiles you can drag, and each column gets a pinned add-card form at its bottom.

## Column body (replaces F2's plain title list)
- The body slot becomes a flex column with two parts: the **card list** (`flex: 1`, `min-height: 0`,
  `overflow-y: auto`, thin scrollbar, padding `0 --space-2 --space-2`) and the **add-card footer** (pinned below it,
  never scrolls away). Header, list and footer together never grow past the board row's height.
- List markup: `<ol aria-label="Cards in {column name}">`, one `<li>` per card in `position` order, gap `--space-2`.
- **Empty column**: the list shows F2's box unchanged (dashed `--color-border`, `--radius-md`, 72px, muted 13px
  "No cards yet"). The whole column stays a drop target (header, box and footer included).

## Card tile
- One focusable element per card: `<div role="button" tabindex="0" aria-roledescription="card">` inside the `<li>`.
  Accessible name = the title only (`aria-labelledby` the title span), per the naming rule. `aria-describedby` = the
  card drag instructions (below); F4/F9 add their badge text ids to it.
- Look: `--color-surface` bg, `--radius-md` (8px), `--shadow-sm`, padding `--space-3`, flex column, gap `--space-2`.
  Dark: plus 1px `--color-border` outline. Hover: `--shadow-md`, `--motion-fast`. `:focus-visible` = `--focus-ring`.
  `cursor: pointer` (F4 opens the editor on click); `grabbing` while dragging. `touch-action: manipulation`.
- Content, top to bottom (rows with nothing in them are not rendered, so a plain card is just its title):
  1. **Label row** (F4): chips in a wrapping row, gap `--space-1`. Reserved spot only; F4 designs the chips.
  2. **Title**: `<span>` 14px weight 500, `--color-text`, line-height 1.4, plain text (never HTML),
     `overflow-wrap: anywhere`, up to 4 lines then ellipsis (`-webkit-line-clamp: 4`); `title` = full title when cut.
  3. **Meta row** (F9): 12px muted, gap `--space-3`: due date on the left, checklist progress ("1 / 3") on the right.
     Reserved spot only; F9 designs it (overdue uses `--color-warning`).

## Grabbing a card (decided: the whole tile, no handle)
Assumed: the whole tile is the drag source. Reason: a 288px card has no room for a calm handle, Trello/Linear users
expect to grab the card itself, and the tile is already the one focusable element F4 needs.
- **Mouse**: drag starts after 4px of movement (same as F2). A click with no movement is a click (F4: opens editor).
- **Touch**: press and hold 200ms (5px tolerance), then the card lifts; a quick swipe still scrolls list and board.
- **Keyboard**: on the focused tile, **Space** picks up. **Enter does not pick up** a card: it is kept for F4 (opens
  the editor). Assumed so both acceptance tests hold (F3 AC-4 uses Space; F4 AC-1 uses Enter). While lifted:
  ArrowUp/ArrowDown move one place in the column; ArrowLeft/ArrowRight move to the next column (empty ones included)
  at the same position number, or at the end if that column is shorter; Space or Enter drops; Escape cancels.
  Arrow keys at an edge do nothing. Focus stays on the moved tile after a drop or cancel, with `--focus-ring`.
- While a card is lifted, columns cannot be picked up and are not targets (F2 kinds rule); the reverse also holds.

## While dragging
- **Lifted card**: drawn in the drag overlay at full size, `--shadow-lg` (dark: with outline), rotated 1deg,
  `cursor: grabbing`. Same look for mouse, touch and keyboard.
- **Drop placeholder**: the slot where the card will land keeps the card's height; contents hidden; 2px dashed
  `--color-border-strong` outline, `--color-background` fill, `--radius-md`. Other cards slide with `--motion-base`
  `--ease-out`. The placeholder moves between columns as the pointer (or arrow key) does.
- **Dropping into an empty column**: hovering anywhere over it swaps the "No cards yet" box for the placeholder;
  the card lands at position 1. Leaving the column brings the box back.
- **Counts follow saved data** (reconciled): pills update right after the drop. If the target then goes over its
  limit it shows the F2 over-limit look. **Warning only**: the drop is always allowed.
- Auto-scroll: the card list scrolls near its top/bottom edges; the board area scrolls sideways near its edges.
- Drop: the overlay settles into the slot (`--motion-base`); the new order shows at once from local state, then saves.
  Dropped outside any column = cancel. Reduced motion: no rotation, no sliding, no settle animation.
- Save fails: order goes back and the hidden `role="status"` region says "Couldn't save. Try again."

## Screen-reader copy (dnd-kit, card kind)
- Instructions (card tiles point `aria-describedby` at their own hidden element, not the column one):
  "To move a card, press Space. Use the up and down arrow keys to move it within a column, and the left and right
  arrow keys to move it to another column. Press Space or Enter to drop it, or Escape to cancel."
- Announcements (N = position from 1, T = cards in that column counting the moved one):
  - pick up: "Picked up card Plan launch. Column To do, position 1 of 3."
  - move (same or other column): "Card Plan launch is now in column Doing, position 2 of 3."
  - drop: "Card Plan launch dropped in column Doing, position 2 of 3."
  - cancel: "Move cancelled. Card Plan launch is back in column To do, position 1 of 3."
- Long titles are read in full (never cut) in every announcement.

## Add-card form (column footer)
- `<form>` padding `--space-2`, top border 1px `--color-border` only when the list is scrolled (else none).
  One row, gap `--space-2`: input (flex 1, 36px, F1 input style, `--color-surface` bg) + "Add card" (secondary,
  leading "+" icon `aria-hidden`). Label "Card title", visually hidden (assumed: a visible label in every column
  is noise; the button and placeholder make the purpose plain). Placeholder "Add a card" (muted).
- Enter or "Add card" submits. Title is trimmed; length is counted after trimming.
- **Error** (blank, or 121+ characters after trimming): "Card title must be 1–120 characters" below the row
  (F1 inline error: `role="alert"`, `aria-describedby`, `aria-invalid`, danger border). Typed text stays, nothing is
  added, focus stays in the field. Clears on the next edit.
- **Submitting**: "Add card" disabled with `aria-busy="true"` (label unchanged).
- **Success**: card added at the end of this column (trimmed title), field cleared and still focused, the list
  scrolls so the new card is in view (smooth unless reduced motion). Count pill updates.
- **Storage failure**: inline error "Couldn't save. Try again.", typed text kept.

## Too much content
- 120-character title with no spaces: wraps anywhere, 4 lines then "…", full text in `title` and announcements.
- 100 cards: only the list scrolls; header (with "100" or "100 / 99") and the add-card footer stay put.
- Loading: nothing renders until the live query answers (F2 rule; no flash of "No cards yet").

## 360px phone
Columns `min(var(--column-width), 100vw - 48px)` as in F2. Input and "Add card" are 40px tall. The footer is pinned,
so the first column's add-card field is fully inside a 360×740 viewport. Touch drag near the board's side edge
scrolls to the next column. `document.documentElement.scrollWidth` stays 360.

## Light / dark
Only F1 tokens, so the system setting switches everything. Dark: tiles and the overlay get the 1px `--color-border`
outline; the placeholder fill (`--color-background`) is darker than the column body, so it reads as a hole.

## Copy (verbatim; en dash U+2013 in "1–120")
"Card title" (hidden label), "Add a card" (placeholder), "Add card", "Card title must be 1–120 characters",
"Couldn't save. Try again.", "No cards yet", list name "Cards in {column name}", roledescription "card",
the instructions and the five announcement forms above.

## Keyboard order
Per column (after F2's "Move column" → "Column actions"): each card tile top to bottom → "Card title" field →
"Add card" → next column. Space lifts a tile; Enter is left for F4.
