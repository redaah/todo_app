# F4 — Card editor: title, description and labels
Figma: none (assumed: nobody to ask). Builds on `F1-boards.md` (tokens, buttons, input with inline error, dialog shell,
naming rule), `F2-columns.md` (status region) and `F3-cards-drag.md` (card tile, reserved label row, Enter/click opens).
**No new tokens**: everything maps to F1 tokens and the F1 label palette. Data: `Card.description`, `Card.labelIds`,
`Label` in `F1-code-design.md`; title rule `validateCardTitle` / "Card title must be 1–120 characters" from F3.
Components: CardEditorDialog (new), CardLabelPicker (new), CreateLabelForm (new), LabelChip (new, shared with F5),
Button (primary, secondary, icon-only), text input with inline error. Reference: F3 board with plain title tiles.
Changes: tiles show label chips above the title; clicking a tile (or Enter on it) opens the card editor dialog.

## Decisions (assumed, unattended)
- **Modal dialog, not a side panel**: native `<dialog>` + `showModal()` gives the focus trap and Escape for free, matches
  the F1 dialog shell, and a side panel would fight the board's sideways scroll. Full screen under 480px.
- **One save model** (backlog note): "Save" writes title, description and attached labels in one go. "Cancel", the
  "Close" button and Escape all discard unsaved card edits with no "discard changes?" prompt (AC-1). A click on the
  backdrop does nothing (so a stray click never loses typing).
- **Creating a label saves it to the board at once** (it is a board change, not a card edit), so it survives Cancel.
  It is **not** attached automatically: focus moves to its checkbox, so attaching is one Space press (AC-4 attaches as a
  separate step). Default colour for the next label: Red (first in palette order).
- **Out of scope** (no criterion asks): deleting a card, renaming or deleting labels. No controls for them in F4.

## Card editor dialog (`<dialog aria-labelledby="{h2 id}">`)
Shell: F1 dialog (`--color-surface-raised`, `--radius-lg`, `--shadow-lg`, backdrop `--color-overlay`, fade + 4px rise
`--motion-base`), width min(640px, 100vw − 32px), max-height calc(100dvh − 32px), flex column. Three parts:
1. **Header** (sticky, padding `--space-5 --space-6 --space-3`): `<h2>` "Edit card" (18px, weight 650); under it muted
   13px "In column {column name}" (one line, ellipsis, `title` = full name). Right: icon-only "×" button,
   `aria-label` = `title` = "Close".
2. **Body** (`overflow-y: auto`, padding `0 --space-6`, flex column, gap `--space-5`), top to bottom:
   - **Title**: visible label "Title" (13px weight 500); `<input>` 40px, 16px weight 650 (16px also stops iOS zoom),
     full width, prefilled with the saved title, caret at the end. Inline error per F1 pattern.
   - **Description**: visible label "Description"; `<textarea>` min 6 rows (~144px), 14px/1.5, placeholder
     "Add more detail" (muted), `resize: vertical`, grows with content up to 50vh then scrolls. No length limit.
   - **Labels** section (below).
   - `{slot: due-date}` — **F9** puts its "Due date" field here, between Labels and the checklist. Empty in F4.
   - `{slot: checklist}` — **F9** puts its "Checklist" section here, the last body section. Empty in F4.
3. **Footer** (sticky, padding `--space-4 --space-6`, top 1px `--color-border` only when the body is scrolled):
   right-aligned "Cancel" (secondary) then "Save" (primary). Storage failure shows a `role="alert"` line left of the
   buttons (13px danger, "!" icon): "Couldn't save. Try again." (editor stays open, edits kept).
Initial focus: the Title field. Enter in Title = Save. Enter in Description adds a new line.

## Save, close, focus
- **Save**: title trimmed and checked by the F3 rule. Blank, spaces only or 121+ characters → error under Title
  "Card title must be 1–120 characters" (`aria-invalid`, `role="alert"`, `aria-describedby`), focus to Title, dialog
  stays, nothing written (title, description and labels all unchanged in the database and on the tile; AC-2).
- **Saving**: "Save" disabled with `aria-busy="true"` (label unchanged).
- **Success**: dialog closes; the tile shows the new title and chips at once; focus returns to that card's tile
  (found by card id, so it works even if the tile re-rendered); hidden `role="status"` region says "Card saved.".
- **Cancel / Close / Escape**: dialog closes, nothing written, focus back to the tile.
- All typed text is plain text: inputs get values, tiles render text nodes; never HTML (AC-3: `<b>x</b>` shows literally).

## Labels section (`<fieldset>`, legend "Labels", 13px weight 500)
- **Attach list** (one checkbox per board label, sorted by name ignoring case; only this board's labels, AC-5):
  wrapping row of toggle chips, gap `--space-2`. Each chip is a `<label>` holding a native `<input type="checkbox">`
  (16px, `accent-color: var(--label-{colour}-text)`) + the label name; accessible name = the name (visible text).
  Chip: 28px tall (40px under 480px), padding `0 --space-2`, `--radius-sm`, bg `--label-{colour}-bg`, text
  `--label-{colour}-text`, 13px weight 500, max-width 100%, name on one line with ellipsis (`title` = full name).
  Checked: 2px inset border in `--label-{colour}-text` + the ticked box (shape, not colour, carries the state).
  `:focus-within` shows `--focus-ring` on the chip. Toggling changes the draft only; "Save" writes it.
- **No labels on the board yet**: muted 13px "No labels on this board yet. Create one below." instead of the list.
- **New label** (nested `<fieldset>`, legend "New label", 13px weight 500, top margin `--space-3`). Not a `<form>`
  (forms cannot nest); Enter in its field runs "Create label" and never saves the card.
  - Row: field label "Label name" (visible, 13px) above; input 36px (flex 1, no placeholder) + "Create label"
    (secondary, leading "+" icon `aria-hidden`) on one row.
  - **Colour**: `<fieldset>` legend "Colour" (12px muted), six radio chips in palette order: "Red", "Orange", "Yellow",
    "Green", "Blue", "Purple". Each is a `<label>` with a visually hidden radio + 10px dot in `--label-{c}-text` + the
    colour name, chip bg `--label-{c}-bg`, 28px tall (40px under 480px). Selected: 2px inset `--label-{c}-text`
    border + check icon replacing the dot. One Tab stop; arrow keys move the choice (native radio group).
  - Rule (trimmed, case ignored): blank, spaces only or 31+ characters → "Label name must be 1–30 characters"; same
    name as a label on this board → "A label with this name already exists". Shown under the row with the F1 inline
    error pattern; typed text kept; focus stays in "Label name".
  - **Success**: label saved to the board, appears in the attach list (sorted), unchecked; name field cleared; colour
    resets to Red; focus moves to the new label's checkbox. Storage failure: "Couldn't save. Try again." under the row.

## Label chips on the card tile (F3 reserved label row)
- Row above the title, wrapping, gap `--space-1`; not rendered when the card has no labels. Order: name, case ignored.
- Chip: `<span>` 20px tall, padding `0 6px`, `--radius-sm`, 12px weight 500, bg `--label-{colour}-bg`, text
  `--label-{colour}-text`, one line, max-width 100%, ellipsis, `title` = full name. Shows the name, always.
- Screen readers: tile `aria-describedby` adds a hidden span "Labels: Urgent, Design" (full names, comma-separated)
  before the F3 drag instructions; the tile's name stays the title only. Tile gets `aria-haspopup="dialog"`.
- The drag overlay shows the same chips.

## Too much content
- 120-character title with no spaces: the input scrolls sideways inside itself; the tile wraps it (F3, 4 lines).
- Long description (5,000 characters, many lines): textarea grows to 50vh, then scrolls; the dialog body scrolls; header
  and footer stay put.
- 30-character label names: chips ellipsize only when wider than the tile or dialog; full name in `title` and in
  "Labels: …". 30+ labels on a board: chips wrap; the dialog body scrolls (no nested scroll box).
- Long column name in "In column …": one line, ellipsis.

## 360px phone (and anything under 480px)
Dialog full screen: `width: 100vw; height: 100dvh; max-height: none; border-radius: 0`, no backdrop visible, no rise
animation (fade only). Header and footer sticky; footer pads `env(safe-area-inset-bottom)`; "Cancel" and "Save" share
the row 50/50. All buttons, inputs and chips 40px. `document.documentElement.scrollWidth` stays 360.

## Light / dark
Only F1 tokens, so the system setting switches everything. Label chips use the dark `-bg`/`-text` pairs (≥9:1). Dark
dialog keeps the F1 1px `--color-border` outline. Checkbox and radio ticks follow `--label-{c}-text`.

## Copy (verbatim; en dash U+2013 in ranges)
"Edit card", "In column {column name}", "Close", "Title", "Description", "Add more detail" (placeholder), "Labels",
"No labels on this board yet. Create one below.", "New label", "Label name", "Create label", "Colour", "Red",
"Orange", "Yellow", "Green", "Blue", "Purple", "Cancel", "Save", "Card title must be 1–120 characters",
"Label name must be 1–30 characters", "A label with this name already exists", "Couldn't save. Try again.",
"Card saved.", "Labels: {names, comma-separated}". Label chip and checkbox names = the label name exactly.

## Keyboard order
Tile: Enter (or click) opens; Space still lifts (F3). Dialog: "Close" → Title → Description → label checkboxes (each
a Tab stop, Space toggles) → "Label name" → Colour (one stop, arrows) → "Create label" → [F9 due date] → [F9 checklist]
→ "Cancel" → "Save". Escape anywhere closes without saving and returns focus to the tile.
