# F9 — Due dates and checklists on cards
Figma: none (assumed: nobody to ask). Builds on `F1-boards.md` (tokens, buttons, input with inline error, naming rule,
status region), `F3-cards-drag.md` (tile, reserved meta row) and `F4-card-editor.md` (editor dialog, `{slot: due-date}`
after Labels, `{slot: checklist}` last, one "Save", Escape discards). Data: `Card.dueDate` (local 'YYYY-MM-DD' or
null) and `ChecklistItem` rows in `F1-code-design.md`; `CardDetailsChanges` gains `dueDate` (F4 code design).
**No new tokens.** Overdue reuses F1's `--color-warning` / `--color-warning-soft` (F1 already reserves them for F9):
light #c2410c on #fff1e6 = 4.68:1, dark #fb923c on #3a2414 = 6.43:1 (both AA for 12px weight 500 text).
Components: DueDateField, ChecklistSection, ChecklistItemRow, CardMetaRow (all new), Button (ghost, secondary,
icon-only), text input with inline error. Reference: F4 tile (chips + title) and editor ending at Labels.
Changes: tiles gain a meta row under the title; the editor gains "Due date" and "Checklist" after Labels.

## Decisions (assumed, unattended)
- **Save model (recommended)**: the **due date goes with "Save"** (it is a card field, in `CardDetailsChanges`;
  Escape/Cancel discard it like the title). **Checklist changes save at once** (add, tick, untick, delete each write
  their row immediately; Cancel does not undo them). Why: items are their own rows, like labels in F4 (created at once);
  AC-3 and AC-4 tick, delete and reload with no Save step; a ticked box that silently un-ticks on Escape would surprise
  people. A muted hint under the "Checklist" heading says so, so the two models never feel random.
- **Blank item gets a message** (not silent): same pattern as F3's add-card. Text trimmed; 1–200 characters (assumed limit).
- **"Today"** is the local calendar date; read on render and again when the tab becomes visible (midnight rollover).
- **Overdue rule** (AC-1): due date before today AND the card is not in the board's last column. Due today is not
  overdue. A one-column board's only column is the last, so nothing there is overdue.
- **Out of scope**: editing item text, reordering items, times of day, reminders.

## Editor: Due date (`{slot: due-date}`, between Labels and Checklist)
- Visible label "Due date" (13px weight 500, F4 style) above a row, gap `--space-2`:
  - native `<input type="date">`, 36px, width 200px, F1 input style (`--radius-sm`, border-strong, `--color-surface`
    bg, accent focus border + `--focus-ring`), `color-scheme: light dark` so the picker icon and popup follow the theme.
    Value = the draft date ('YYYY-MM-DD'); the browser shows it in its own format (e.g. "03/09/2026"). Empty = no date.
  - "Clear due date": ghost button, leading "×" icon `aria-hidden`, visible text (not icon-only). Rendered only when the
    draft has a date. Click: draft becomes null, input empties, focus moves to the date input.
- Draft only: changing or clearing writes nothing until "Save"; Escape/Cancel/Close throw it away (F4 rule).
- Enter in the date input does not save (people type dates segment by segment). The editor never shows "Overdue"
  (that word lives on the tile only; see screen-reader note).

## Editor: Checklist (`{slot: checklist}`, last body section)
`<section aria-labelledby>`; header row: `<h3>` "Checklist" (13px weight 500, matching F4 legends) + right-aligned
muted 12px tabular-nums "{done} of {total} done" (hidden when there are no items). Under it, muted 12px hint:
"Checklist changes save right away."
- **List**: `<ul>` of rows in `position` order, gap `--space-1`. Row: min 36px (40px under 480px), padding
  `--space-1 --space-2`, `--radius-sm`, hover `--color-surface-sunken`, flex, gap `--space-2`, items top-aligned.
  - `<label>` (flex 1) wrapping a native `<input type="checkbox">` (16px, `accent-color: var(--color-accent)`) + the
    item text (14px, `overflow-wrap: anywhere`, no clamp). Accessible name = the item text exactly.
    `:focus-within` on the checkbox shows `--focus-ring` on the box.
  - Done: text `--color-text-muted` + `text-decoration: line-through`. The tick is the signal; colour is extra.
  - Delete: icon-only 32×32 ghost button (40×40 under 480px), trash icon `aria-hidden`, always visible (no hover-only
    controls), `aria-label` = `title` = `Delete item "{text}"` (straight quotes; full text, never cut). Hover:
    ghost-danger look (danger text, danger-soft bg). No confirm: one item is cheap to retype.
- **No items**: no list; muted 13px "No items yet." under the hint.
- **Add item** (not a `<form>`; forms cannot nest): one row, gap `--space-2`: input (flex 1, 36px, F1 style),
  visually hidden label "Checklist item", placeholder "Add an item" + "Add item" (secondary, leading "+" `aria-hidden`).
  Enter in the field = "Add item"; it never saves the card.
  - Blank, spaces only or 201+ characters after trimming → "Item must be 1–200 characters" under the row (F1 inline
    error: `role="alert"`, `aria-invalid`, `aria-describedby`, danger border). Nothing added, typed text kept, focus
    stays; clears on the next edit.
  - Adding: "Add item" disabled with `aria-busy="true"` (label unchanged).
  - Success: item (trimmed) appended at the end, unticked; field cleared and still focused; the new row scrolls into
    view (smooth unless reduced motion); hidden status "Item added.".
- **Tick / untick**: writes `done` at once. **Delete**: removes the row at once; focus moves to the next row's checkbox,
  else the previous row's, else the "Checklist item" field; hidden status "Item deleted.".
- Storage failure (any checklist write): the change is undone on screen and a `role="alert"` line under the list says
  "Couldn't save. Try again." (13px danger, "!" icon). Clears on the next checklist action.
- The tile behind the dialog updates live (live query), so its "1 / 3" is already right when the editor closes.

## Card tile meta row (F3 reserved row, under the title)
- Not rendered when the card has no due date and no checklist items. 12px, `--color-text-muted`, flex, `flex-wrap:
  wrap`, `align-items: center`, gap `--space-1 --space-3`, `font-variant-numeric: tabular-nums`.
- **Left: due date** (when set): 14px calendar icon `aria-hidden` + short date. Format: "Mar 9" in the current year,
  "Mar 9, 2027" in any other year (`en-US`, month short, day numeric, built from the string's parts, never
  `new Date('YYYY-MM-DD')`, which is UTC). Dates never ellipsize.
- **Overdue** (rule above): the date text turns `--color-warning`, and right after it a badge: pill 20px tall,
  padding `0 6px`, `--radius-pill`, bg `--color-warning-soft`, text `--color-warning`, 12px weight 500, 12px clock
  icon `aria-hidden` + text "Overdue". Icon + word, so colour is never the only signal. A card in the last column shows
  the plain muted date with no badge.
- **Right: checklist progress** (only when total ≥ 1; never "0 / 0"): `margin-left: auto`; 14px check-square icon
  `aria-hidden` + "{done} / {total}" (spaces around the slash, e.g. "1 / 3", "0 / 1"). All done ("3 / 3"): the icon
  becomes the filled check-square, text stays muted (shape carries "complete"; no new colour).
- Only progress, no date: progress still sits on the right. The drag overlay shows the same meta row.
- **Screen readers** (tile name stays the title only). `aria-describedby` order: labels (F4) → due → overdue →
  progress → F3 drag instructions.
  - Due: hidden span "Due March 9, 2026." (full month and year always).
  - Overdue: points at the **visible badge's id** (reads "Overdue"). Do not add a hidden "Overdue" copy: the word must
    appear once per tile so tests' `getByText('Overdue')` find exactly one.
  - Progress: hidden span "Checklist: 1 of 3 done." (the visible "1 / 3" is inside the tile button, so it is not read
    twice).

## Too much content
- 200-character item with no spaces: wraps anywhere in the editor; its delete name holds the full text.
- 100 items: the list grows; the dialog body scrolls (no nested scroll box); header and footer stay put (F4). Tile:
  "37 / 100" fits; tabular numbers keep the width steady.
- Overdue + far-year date + "100 / 100" on a narrow tile: the row wraps; progress drops to its own line, right-aligned.

## 360px phone (and under 480px)
Tile content width ~264px: "Mar 9" + "Overdue" badge (~120px) + "1 / 3" (~48px) fit on one line. Editor is full screen
(F4): date input full width with "Clear due date" on the row below it (40px); checklist rows, checkboxes' hit area
(whole row label), delete buttons, input and "Add item" all 40px. `document.documentElement.scrollWidth` stays 360.

## Light / dark
Only F1 tokens, so the system setting switches everything. Dark overdue badge #fb923c on #3a2414 (6.43:1); dark muted
meta text #9aa5b4 on #1b2129 (6.49:1). Date input uses `color-scheme` so its calendar icon is visible on dark.

## Copy (verbatim; en dash U+2013 in "1–200")
"Due date", "Clear due date", "Overdue", "Checklist", "{done} of {total} done", "Checklist changes save right away.",
"No items yet.", "Checklist item" (hidden label), "Add an item" (placeholder), "Add item", `Delete item "{text}"`,
"Item must be 1–200 characters", "Item added.", "Item deleted.", "Couldn't save. Try again.", tile "Mar 9" /
"Mar 9, 2027", "{done} / {total}" (e.g. "1 / 3"), hidden "Due March 9, 2026.", hidden "Checklist: 1 of 3 done.".
Checkbox name = the item text exactly.

## Keyboard order
Dialog (F4 order, slots filled): … "Create label" → "Due date" → "Clear due date" (when shown) → each item: checkbox
(Space toggles) → `Delete item "…"` → "Checklist item" field → "Add item" → "Cancel" → "Save". Escape closes and
discards the due date draft only (checklist writes already happened); focus back to the tile.
