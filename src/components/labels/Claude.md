# src/components/labels/

Labels of the open board: coloured tags a card can carry. Each board keeps its own set.
Screen spec: `roadmap/sprints/sprint-001/designs/F4-card-editor.md`; code design:
`roadmap/designs/F4-code-design.md`.

## Files

- `index.ts` — public API: `BoardLabelsProvider`, `useBoardLabels`, `CardLabelChips`,
  `CardLabelPicker`, `validateLabelName`
- `label-name-rules.ts` — `validateLabelName`: 1–30 characters after trimming, unique on the
  board ignoring case
- `label-colour-names.ts` — `LABEL_COLOUR_NAMES` (Red … Purple, palette order) and
  `readLabelColourStyle` (sets `--chip-bg` / `--chip-text` for chip CSS)
- `board-labels-context.tsx` — `BoardLabelsProvider`: the open board's labels, live, name order
- `card-label-chips.tsx` — a tile's chip row plus hidden "Labels: …" text for screen readers
- `card-label-picker.tsx` — the editor's "Labels" group: one checkbox chip per board label
- `new-label-fields.tsx` — the "New label" group: name, colour radios, "Create label"; a
  failed save (not a taken name) is logged
- CSS: `label-chips.module.css`, `label-picker.module.css`
- `*.test.ts(x)` — name rule, board scope and new-label fields (render `LanesApp`)

## Dependencies

- `services/database`, `services/results`. Never imports `components/cards`: `lanes-app.tsx`
  hands the chips and the picker to the cards through render props.

## Conventions

- Creating a label saves it to the board at once, attached to no card; ticking a checkbox only
  changes the card editor's draft ("Save" writes it).
- "New label" is a fieldset, not a form: Enter in "Label name" creates the label only.
- Label names always render as text nodes, never HTML.
