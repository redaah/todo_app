# F5 — Search and filter the board
Figma: none (assumed: nobody to ask). Builds on `F1-boards.md` (tokens, buttons, native-select look of the board switcher,
naming rule, status region), `F2-columns.md` (header count pill, over-limit look, "No cards yet" box), `F3-cards-drag.md`
(tile, drag rules, announcements), `F4-card-editor.md` (label chips, label sort) and `F9-due-dates-checklists.md`
(overdue rule, "Overdue" badge, local "today"). **No new tokens.** Data is only read; filters never write.
Components: BoardFilterBar (new: search field, two selects, count, hint, "Clear filters"), NoCardsMatch (new),
Button (ghost), native `<select>` styled like the F1 switcher. Reference: F1 board header (h2 + Rename/Delete) over the
F2 column row. Changes: a filter bar row appears under the board header; cards that fail the filters are hidden.

## Decisions (assumed, unattended)
- Assumed: filters live in the **board header**, not the top bar (they act on the open board; the top bar is for boards).
- Assumed: label and due state are **native `<select>`s** like the F1 switcher (free keyboard and phone pickers).
- Assumed (backlog note): one label and one due state at a time; text, label and due state must all match; weeks run
  Monday–Sunday; filters reset on reload and when another board is opened.
- Assumed: filtering is instant on every keystroke, with no animation (calm, and tests need no waits).
- Assumed: while a filter is active, **cards cannot be dragged**; columns still can (moving a column never touches card order).
- Assumed: clicking a tile or Enter still opens the editor; adding cards still works. A new card that fails the filters
  stays hidden and only raises Y in the count. If a save makes the open card stop matching, focus goes to the search field.

## Filter bar (`<div role="search" aria-label="Filter cards">`)
Sits in the board header right under the h2 row, top margin `--space-3`, `display: flex`, `flex-wrap: wrap`,
`align-items: center`, gap `--space-2 --space-3`. Left to right:
1. **Search field**: `<input type="search">`, 32px tall, width 240px, F1 input style (`--radius-sm`, border-strong,
   `--color-surface` bg, accent focus border + `--focus-ring`), 16px magnifier icon inside on the left (`aria-hidden`,
   muted), left padding 32px. Label "Search cards", visually hidden (the icon and placeholder show the purpose);
   placeholder "Search cards" (muted). WebKit's built-in clear "×" is hidden (`::-webkit-search-cancel-button`), so
   every browser behaves the same. Escape in the field clears only the text. `aria-describedby` = the count when shown.
2. **Label select**: visible label "Label" (12px muted, left of the field, like "Board"), field 32px, max-width 180px,
   ellipsis. Options: "All labels" (default) then this board's labels sorted by name, case ignored (F4 order), showing
   the full name. Not rendered when the board has no labels.
3. **Due select**: visible label "Due", same field look. Options in order: "Any due date" (default), "Overdue",
   "Due this week", "No date".
4. **Count** (only while a filter is active): `<p>` 13px weight 500, `--color-text-muted`, `tabular-nums`, exactly
   "X of Y cards", e.g. "2 of 10 cards", "0 of 3 cards". X = cards shown, Y = all cards on the board. Always "cards"
   (assumed: one rule; "1 of 1 cards" only on a one-card board).
5. **"Clear filters"** (only while a filter is active): ghost button, leading "×" icon `aria-hidden`.
6. **Drag hint** (only after a blocked drag; see below), pushed to the end of the row (`margin-left: auto`).
**Active look**: a select with a non-default value, and the search field with text, get `--color-accent` border and
`--color-accent-soft` bg (the chosen value's text is the real signal; colour is extra).
"Filter active" = trimmed search text is not empty, or label ≠ "All labels", or due ≠ "Any due date". "   " is not active.

## Board while filtered
- Cards that fail are **not rendered** (removed, not just hidden by CSS), so tests and screen readers see only matches.
  Shown cards keep their saved order. Columns all stay, even with 0 shown cards.
- **Header counts keep saved totals**: the F2 pill still reads "6 / 5" with the over-limit look when 2 of its 6 cards
  show. Assumed: no "2 shown" extra in the header (the bar count already says it; one number per place).
- Column body while filtered: with 0 shown cards, the body shows nothing (keeps its 96px min-height). F2's "No cards yet"
  box is hidden while filtering (it would be false for a column whose cards are only hidden).
- `<ol aria-label="Cards in {column name}">` stays; it simply has fewer items.

## "No cards match" (board level, once)
When a filter is active and X = 0: one banner as the first child of the board area, above the column row (columns and
headers stay visible below it). Width min(480px, 100% − 32px), centered, margin `--space-4 auto 0`, padding
`--space-4 --space-5`, `--color-surface` bg, 1px dashed `--color-border-strong`, `--radius-lg`, flex, gap `--space-3`,
items centered: 24px muted magnifier icon (`aria-hidden`), then text: "No cards match" (16px weight 650, `--color-text`)
and below it the muted 13px line "Try other words, another label or another due date.". No button inside (the bar's
"Clear filters" is the only one, so the page never has two). Not a heading; it is a `<p>` pair. Gone as soon as X ≥ 1.

## Dragging while filtered (AC-5)
- Cards are not drag sources while a filter is active. Mouse: pressing and moving past 4px does not lift the card; the
  tile stays put, cursor `not-allowed` while the button is held. Touch: holding 200ms does not lift; swipes still scroll.
  Keyboard: Space on a tile does nothing to the card. Order in storage never changes.
- Each such try shows the **hint**: one element, `<p role="status">` (polite), 13px `--color-text-muted`, 16px info
  icon (`aria-hidden`) + "Clear filters to move cards". It is both the visible text and the screen-reader announcement
  (never a second hidden copy, so `getByText` finds exactly one). It stays until filters are cleared. A repeated try
  re-announces it (text emptied, then set again on the next frame) and flashes its bg `--color-accent-soft` for
  `--motion-slow` (no flash under reduced motion).
- While filtered, tiles drop the F3 drag instructions from `aria-describedby` (roledescription "card" stays);
  Enter still opens the editor.

## Clearing
- "Clear filters": empties the search, sets "All labels" and "Any due date", every card shows in saved order, count,
  hint and banner disappear, focus moves to the search field (the button itself is gone). Status: "Filters cleared.".
- Emptying the search by hand (or Escape) with no other filter has the same visual result (AC-2: count text gone).

## Screen-reader announcements (F2's shared hidden `role="status"` region)
- After any filter change, once input has been still for 500ms: "Filter results: 2 of 10." (worded so it never repeats
  the visible "X of Y cards" or "No cards match" strings). With 0: "Filter results: 0 of 3.". Nothing when filters end.
- "Filters cleared." after "Clear filters". The drag hint announces itself (above).

## Too much content
- 30-character label names: the closed select ellipsizes at 180px; the native list shows full names. 30+ labels: native
  list scrolls.
- Long search text: scrolls inside the field. "100 of 100 cards" fits; tabular numbers keep the width steady.
- 100 cards, 3 match: columns shrink to their content; the board area does not jump sideways.
- Narrow desktop (under ~900px): the bar wraps; the hint drops to its own line, left-aligned.

## 360px phone (under 480px)
Board header: h2 line, Rename/Delete row (F1), then the bar as rows: (1) search field full width, 40px; (2) Label and Due
side by side, 50/50, 40px, their labels visually hidden (still the labels, like "Board"); with no labels, Due takes the
full width; (3) count left, "Clear filters" right (40px), only while active; (4) hint, full width, only after a try.
Banner full width minus 16px margins. `document.documentElement.scrollWidth` stays 360.

## Light / dark
Only F1 tokens, so the system setting switches everything. Muted count and hint: #5b6676 on #f6f7f9 (light), #9aa5b4 on
#12161c (dark), both ≥5:1. Active fields: accent-soft bg with `--color-text` value text (≥ AA both modes). Selects use
`color-scheme: light dark` so the native list follows the theme.

## Reduced motion
`--motion-*` are 0ms: the active-look transition, the hint flash and the banner appear instantly. Filtering itself has
no animation in either mode.

## Note for test-designer (getByText clash)
The Due select has an `<option>` "Overdue", so a board-wide `getByText('Overdue')` now finds the option plus each badge
(RTL counts `<option>` text). Scope badge queries to tiles (e.g. `within(list)`), and pick options with
`selectOption('Overdue')` / `getByRole('combobox', { name: 'Due' })`. Use exact names for "Clear filters" (Playwright's
default substring match also hits "Clear filters to move cards").

## Keyboard order
Top bar (F1) → "Rename board" → "Delete board" → "Search cards" → "Label" (when shown) → "Due" → "Clear filters" (when
shown) → columns (F2/F3: "Move column" → "Column actions" → shown tiles → "Card title" → "Add card" → …). Count,
hint and banner are not focusable. Arrow keys inside a closed select change the value (native).

## Copy (verbatim)
"Filter cards" (region name), "Search cards" (hidden label and placeholder), "Label", "All labels", "Due",
"Any due date", "Overdue", "Due this week", "No date", "X of Y cards" (e.g. "2 of 10 cards", "0 of 3 cards"),
"Clear filters", "No cards match", "Try other words, another label or another due date.", "Clear filters to move cards",
"Filters cleared.", "Filter results: X of Y.". Label options = the label names exactly.
