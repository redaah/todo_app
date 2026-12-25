# E2E flows — Cards

Format and template: `../e2e-flows.md`.

## Flow — Add a card

- **Entry point:** 'Add a card' field and '+ Add card' button at the bottom of each column
- **Code index:**
  - `src/components/cards/column-card-list.tsx:ColumnCardList` (from `src/lanes-app.tsx`)
  - `src/components/cards/add-card-form.tsx:AddCardForm`
  - `src/components/cards/card-title-rules.ts:validateCardTitle`
  - `src/services/database/card-queries.ts:addCardToColumn`
- **Integration test:** `src/components/cards/add-card-form.test.tsx`,
  `src/services/database/card-queries.test.ts`, `card-queries-refusals.test.ts`
- **E2E test:** `tests/cards-add.spec.ts`

## Flow — Move a card

- **Entry point:** a card tile (pointer, touch, or keyboard: Space, arrows, Space/Enter)
- **Code index:**
  - `src/components/cards/board-card-order-context.tsx:BoardCardOrderProvider`
  - `src/components/cards/sortable-card-tile.tsx:SortableCardTile`
  - `src/services/drag-and-drop/board-collision-detection.ts:detectBoardCollisions`,
    `board-keyboard-coordinates.ts:boardKeyboardCoordinates`
  - `src/components/cards/use-board-card-order.ts:useBoardCardOrder` ←
    `card-order-preview.ts:moveCardIdToPlace`, `card-drag-announcements.ts`
  - `src/services/database/card-queries.ts:moveCardToPosition`
- **Integration test:** `src/components/cards/card-move-over-limit.test.tsx`,
  `src/components/cards/card-order-preview.test.ts`
- **E2E test:** `tests/cards-move-mouse.spec.ts`, `cards-move-touch.spec.ts`,
  `cards-move-keyboard.spec.ts`, `cards-move-announcements.spec.ts`,
  `cards-move-save-error.spec.ts`

## Flow — Edit a card's title and description

- **Entry point:** click a card tile, or focus it and press Enter ("Edit card" dialog)
- **Code index:**
  - `src/components/cards/sortable-card-tile.tsx:SortableCardTile` →
    `card-editor-context.tsx:useOpenCardEditor`
  - `src/components/cards/card-editor-context.tsx:CardEditorProvider` (from `src/lanes-app.tsx`)
  - `src/components/cards/card-editor-dialog.tsx:CardEditorDialog` ←
    `src/services/database/card-details-queries.ts:readCardEditorContext`
  - `src/components/cards/card-editor-form.tsx:CardEditorForm` ← `use-card-editor-draft.ts`,
    `card-title-rules.ts:validateCardTitle`, `card-editor-footer.tsx:CardEditorFooter`
  - `src/services/database/card-details-queries.ts:updateCardDetails`
- **Integration test:** `src/components/cards/card-editor-title-errors.test.tsx`,
  `card-editor-plain-text.test.tsx`, `card-editor-save-error.test.tsx`,
  `src/services/database/card-details-queries.test.ts`
- **E2E test:** `tests/card-editor-edit.spec.ts`

## Flow — Create, attach and detach labels

- **Entry point:** the "Labels" section of the card editor ("New label", label checkboxes)
- **Code index:**
  - `src/components/labels/board-labels-context.tsx:BoardLabelsProvider` (from `src/lanes-app.tsx`)
    ← `src/services/database/label-queries.ts:readBoardLabels`
  - `src/components/labels/card-label-picker.tsx:CardLabelPicker`
  - `src/components/labels/new-label-fields.tsx:NewLabelFields` ←
    `label-name-rules.ts:validateLabelName`, `label-queries.ts:createBoardLabel`
  - `src/services/database/card-details-queries.ts:updateCardDetails` (on "Save")
  - `src/components/labels/card-label-chips.tsx:CardLabelChips` (tile and drag overlay, via
    `src/components/cards/card-tile-face.tsx:CardTileLabelsProvider`)
- **Integration test:** `src/components/labels/label-name-rules.test.ts`,
  `board-labels-scope.test.tsx`, `new-label-fields.test.tsx`,
  `src/services/database/label-queries.test.ts`
- **E2E test:** `tests/card-labels-attach.spec.ts`
