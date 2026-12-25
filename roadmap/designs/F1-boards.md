# F1 — Boards (and the Lanes visual system)
Figma: none (assumed: nobody to ask). First screen spec of sprint 001: F2–F9 reuse the tokens, shell and patterns below.
Reference: `F1-before.png` (scratch only) shows just "Lanes" + tagline on a blank grey page. Changes: tagline removed,
top bar with brand, board switcher and "New board"; board header with rename/delete; board area fills the rest.

## Tokens (add to `src/global-theme.css`; keep existing names, values light / dark)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-background` | #f6f7f9 | #12161c | page, board area |
| `--color-surface` | #ffffff | #1b2129 | top bar, cards, inputs |
| `--color-surface-sunken` | #eef1f5 | #161b22 | column body (F2), ghost-button hover |
| `--color-surface-raised` | #ffffff | #232a34 | dialogs, popovers |
| `--color-overlay` | rgb(15 20 30 / .45) | rgb(0 0 0 / .6) | dialog backdrop |
| `--color-text` / `--color-text-muted` | #1c2430 / #5b6676 | #e6eaf0 / #9aa5b4 | muted ≥5:1 on every surface |
| `--color-border` / `--color-border-strong` | #dde2e8 / #8a94a3 | #2c3440 / #6b7788 | dividers / input + button outlines (≥3:1) |
| `--color-accent` / `-hover` / `-soft` | #3b6fe0 / #2f5fd0 / #e8effd | #7aa2ff / #9ab8ff / #1e2a44 | primary, links, selected |
| `--color-on-accent` | #ffffff (4.6:1) | #0f1420 (7.4:1) | text on accent |
| `--color-danger` / `-hover` / `-soft` | #c62828 / #a91f1f / #fdecec | #f87171 / #fca5a5 / #3a1a1c | delete, errors |
| `--color-on-danger` | #ffffff (5.6:1) | #1a0b0b (6.9:1) | text on danger |
| `--color-warning` / `-soft` | #c2410c / #fff1e6 | #fb923c / #3a2414 | over-limit "6 / 5" (F2), overdue (F9) |
| `--focus-ring` | `0 0 0 2px var(--color-background), 0 0 0 4px var(--color-accent)` | same | every `:focus-visible` |

Label colours (F4/F5/F9), chip bg / text, all ≥5.9:1 light and ≥9:1 dark. The text colour doubles as the swatch dot.
| Label | Light bg / text | Dark bg / text |
|---|---|---|
| `--label-red-*` | #fde2e1 / #9f1d1d | #4a1d1f / #fecaca |
| `--label-orange-*` | #feead7 / #9a3412 | #4a2a14 / #fed7aa |
| `--label-yellow-*` | #fdf3c4 / #854d0e | #433a12 / #fde68a |
| `--label-green-*` | #dcf5e3 / #166534 | #173d26 / #bbf7d0 |
| `--label-blue-*` | #dde9fe / #1e4fb8 | #1b2f55 / #bfdbfe |
| `--label-purple-*` | #ede4fd / #6b21a8 | #34204f / #e9d5ff |
(each name has `-bg` and `-text`, e.g. `--label-red-bg`, `--label-red-text`). Colour is never the only signal: chips show the label name.

Scales (same in both modes unless noted):
- Spacing `--space-1..10`: 4, 8, 12, 16, 20, 24, —, 32, —, 40px (1,2,3,4,5,6,8,10).
- Type `--font-size-xs/sm/md/lg/xl/2xl`: 12/13/14/16/20/24px. Body 14px/1.5. Weights 400, 500 (buttons, labels), 650 (headings).
  Headings `letter-spacing: -0.01em`. Numbers in counts use `font-variant-numeric: tabular-nums`.
- Radius `--radius-sm/md/lg/pill`: 6 (chips, inputs), 8 (buttons, cards), 12 (columns, dialogs), 999px.
- Shadows `--shadow-sm/md/lg`: light `0 1px 2px rgb(16 24 40/.06)` / `0 4px 12px rgb(16 24 40/.10)` / `0 16px 40px rgb(16 24 40/.18)`;
  dark same offsets at alpha .4/.5/.6 plus a 1px `--color-border` outline (shadows barely show on dark).
- Motion `--motion-fast/base/slow`: 120/200/320ms, `--ease-out: cubic-bezier(.2,.8,.2,1)`. Under
  `prefers-reduced-motion: reduce` all three become 0ms (dialogs and drag previews appear without movement).
- Layout `--topbar-height` 56px, `--column-width` 288px (F2), `--board-gap` 16px.

## App shell (top to bottom)
1. **Top bar** (`<header>`, sticky, `--color-surface`, bottom `--color-border`, height 56px, padding `0 --space-4`):
   left: brand mark (20px accent rounded square with three white vertical bars, inline SVG, `aria-hidden`) + `<h1>Lanes</h1>`
   (18px, weight 650; must stay heading level 1 "Lanes"); then a 1px divider; then the **board switcher**;
   right: **"New board"** (primary button, leading "+" icon `aria-hidden`).
2. **Board header** (`--space-5` top, `--space-4` sides): `<h2>` open board name (24px, weight 650, one line, ellipsis,
   `title` = full name) followed by two buttons: "Rename board" (ghost) and "Delete board" (ghost-danger).
3. **Board area** (`<main>`): fills the remaining height; columns (F2) sit in a row with `--board-gap`; only this area scrolls
   sideways (`overflow-x: auto`, scrollbar thin, `--space-4` side padding). `html`/`body` never scroll sideways at any width.
   F1 alone: a board with no columns shows muted text "This board has no columns yet." (F2 replaces it with its own empty state).

Board switcher. Assumed: a styled native `<select>` with visible label "Board" (12px muted, left of the field;
visually hidden below 480px but still the label). Reason: free keyboard + phone picker support, no custom popup bugs.
Field: `appearance: none`, chevron icon, 32px tall, `--radius-md`, `--color-border-strong`, width up to 280px, text ellipsis.
Options list boards in creation order (oldest first), the open one selected; picking one opens it at once.
Long names: the closed field ellipsizes; the native list shows full names (60 chars wrap or scroll per OS). 100 boards: native list scrolls.

## Shared patterns (F2–F9 must reuse)
- **Buttons**: height 32px (40px under 480px for touch), padding `0 --space-3`, `--radius-md`, 14px weight 500, icon 16px + `--space-2` gap.
  Primary = accent bg / on-accent text, hover accent-hover. Secondary = surface bg, border-strong outline, text colour.
  Danger = danger bg / on-danger. Ghost = no bg, muted text, hover sunken bg + text colour; ghost-danger = ghost with danger text,
  hover danger-soft bg. Icon-only = 32×32 ghost. Disabled: 50% opacity, `cursor: not-allowed`. All: `--motion-fast` bg transition.
- **Accessible-naming rule (one rule)**: every control is named by its visible text. Inputs use a visible `<label>`
  (may be visually hidden only where stated). Icon-only buttons are the sole exception: `aria-label` equals their `title` tooltip,
  written as the same verb phrase a visible button would use (e.g. "Delete column"). Decorative icons get `aria-hidden="true"`.
- **Text input with inline error**: label above (13px weight 500), input 36px, `--radius-sm`, border-strong, surface bg;
  focus = accent border + `--focus-ring`. Error: `aria-invalid="true"`, border danger, message below in 13px danger text with a
  small "!" icon, in an element with `role="alert"`, linked by `aria-describedby`. Error shows on submit, clears on next edit.
  Focus returns to the field on error.
- **Confirm dialog**: native `<dialog>` opened with `showModal()` (focus trapped, Escape = Cancel), width min(420px, 100vw − 32px),
  `--surface-raised`, `--radius-lg`, `--shadow-lg`, padding `--space-6`, backdrop `--color-overlay`. Title `<h2>` 18px names the
  action ("Delete board?"); body names the item in quotes, bold; footer right-aligned: "Cancel" (secondary) then danger confirm.
  Initial focus on "Cancel". Closing returns focus to the button that opened it. Fade + 4px rise, `--motion-base`.
- **Form dialog**: same shell; field(s), footer "Cancel" (secondary) + primary submit. Enter submits.
- **Empty state**: centered in its container, max 360px, 40px muted outline icon, `<h2>` 20px, one muted sentence, one primary button.
- Focus: every interactive element shows `--focus-ring` on `:focus-visible` only; never `outline: none` without it.

## F1 screens and states
- **First visit**: sample board "Product launch" open; switcher shows it; h2 "Product launch"; its columns fill the board area.
- **Switcher, many/long names**: 60-char name ellipsized in the field and h2 (full name in `title`); top bar never wraps on desktop.
- **New board**: "New board" opens a form dialog. Title "New board"; field label "Board name", empty, focused; buttons
  "Cancel", "Create board". Submit "   " → error "Board name must be 1–60 characters", no board added, dialog stays.
  Submitting: "Create board" disabled with `aria-busy="true"` (label unchanged). Success: dialog closes, new board (trimmed name) is
  open, selected in the switcher, shows "This board has no columns yet.", focus moves to the h2 (`tabindex="-1"`).
- **Rename**: inline. "Rename board" swaps the h2 for a form: input (label "Board name", visually hidden, prefilled, text selected,
  24px to match the h2), "Save" (primary), "Cancel" (secondary). Enter = Save, Escape = Cancel. Blank or 61+ chars → same
  inline error "Board name must be 1–60 characters", old name kept everywhere. Success: h2 + switcher show the new name, focus to h2.
- **Delete**: "Delete board" opens the confirm dialog. Title "Delete board?"; body: "**“Product launch”** and all its columns,
  cards, labels and checklist items will be deleted. This can't be undone."; buttons "Cancel", "Delete". Cancel: nothing changes.
  Delete: the next remaining board (first in creation order) opens; focus to its h2.
- **No boards**: top bar keeps brand only (switcher, "New board" in the bar, rename and delete are hidden, so exactly ONE
  "New board" button exists on the page). Board area shows empty state: board icon, h2 "No boards yet",
  "Create a board to start planning your work.", primary button "New board" (opens the New board dialog).
- Note (reconciled): the open board's columns view (F2) is plugged in below the board header.
- **Errors from storage** (IndexedDB write fails): inline error under the field "Couldn't save. Try again." and no state change.
- **360px phone**: top bar row 1 = brand + "New board"; row 2 = switcher at full width (label visually hidden). Board header:
  h2 on its own line, buttons below in a row. Board area scrolls sideways with `scroll-snap-type: x mandatory`; columns
  `min(--column-width, 100vw − 48px)` so the next column peeks. Dialogs full width minus 16px margins. No page-level sideways scroll.

## Copy (verbatim)
"Lanes", "Board", "New board", "Board name", "Create board", "Cancel", "Rename board", "Save", "Delete board", "Delete board?", "Delete",
"Board name must be 1–60 characters", "No boards yet", "Create a board to start planning your work.",
"This board has no columns yet.", "Couldn't save. Try again.", sample board "Product launch".

## Keyboard order
Top bar: board switcher → "New board". Board header: "Rename board" → "Delete board" → board area (F2 columns).
Rename form: input → Save → Cancel. Dialogs: field → Cancel → confirm/submit (focus starts on field, or Cancel when no field).
