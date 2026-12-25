# E2E flows — Columns

Format and template: `../e2e-flows.md`.

## Flow — Add, rename and limit columns

- **Entry point:** 'Add column' form (row end or empty state), 'Column actions' menu
- **Code index:**
  - `src/components/columns/board-columns-view.tsx:BoardColumnsView` (from `src/lanes-app.tsx`)
  - `src/components/columns/add-column-form.tsx:AddColumnForm` → `column-queries.ts:addColumnToBoard`
  - `src/components/columns/column-rename-form.tsx:ColumnRenameForm`,
    `column-limit-form.tsx:ColumnLimitForm` → `column-queries.ts:updateColumnSettings`
  - `column-name-rules.ts:validateColumnName`, `column-card-limit-rules.ts:validateColumnCardLimit`
  - `column-count-pill.tsx:ColumnCountPill` ← `column-card-count.ts:formatColumnCardCount`
- **Integration test:** `src/components/columns/column-card-count.test.tsx`,
  `src/services/database/column-queries.test.ts`
- **E2E test:** `tests/columns-add.spec.ts`, `tests/columns-edit.spec.ts`

## Flow — Reorder columns

- **Entry point:** 'Move column' handle (pointer, touch or keyboard)
- **Code index:**
  - `src/components/columns/board-columns-row.tsx:BoardColumnsRow`
  - `src/services/drag-and-drop/board-drag-context.tsx:BoardDragContext`,
    `board-drag-announcements.ts:createSortableAnnouncements`
  - `src/components/columns/use-board-column-order.ts:useBoardColumnOrder`
  - `src/services/database/column-queries.ts:moveColumnToPosition`
- **Integration test:** `src/services/database/column-queries.test.ts`
- **E2E test:** `tests/columns-reorder.spec.ts`, `tests/columns-reorder-announcements.spec.ts`

## Flow — Delete a column

- **Entry point:** 'Delete column' in the 'Column actions' menu
- **Code index:**
  - `src/components/columns/column-delete-flow.tsx:useColumnDeleteFlow` (confirms if cards)
  - `src/services/database/column-deletion.ts:deleteColumnWithCards`
- **Integration test:** `src/services/database/column-deletion.test.ts`
- **E2E test:** `tests/columns-delete.spec.ts`
