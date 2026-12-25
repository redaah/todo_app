# E2E flows — Due dates and checklists

Format and template: `../e2e-flows.md`.

## Flow — Set or clear a card's due date

- **Entry point:** the "Due date" field in the "Edit card" dialog, then "Save"
- **Code index:**
  - `src/lanes-app.tsx:LanesApp` (`renderEditorSections`) →
    `src/components/cards/card-editor-form.tsx:CardEditorForm`
  - `src/components/due-dates/card-due-date-field.tsx:CardDueDateField` (draft only)
  - `src/services/database/card-details-queries.ts:updateCardDetails` ←
    `src/services/local-dates/local-date-validation.ts:isLocalDate`
- **Integration test:** `src/components/due-dates/card-due-date-draft.test.tsx`,
  `src/components/due-dates/card-due-date-field.test.tsx`,
  `src/components/cards/due-date-checklist-enter-guard.test.tsx`,
  `src/services/database/card-due-date-save.test.ts`
- **E2E test:** `tests/due-date-overdue.spec.ts`

## Flow — See a due date and the "Overdue" badge on a tile

- **Entry point:** the open board (tile meta row)
- **Code index:**
  - `src/components/due-dates/board-due-dates-context.tsx:BoardDueDatesProvider` ←
    `src/services/local-dates/use-local-today.ts:useLocalToday`
  - `src/components/cards/card-tile-face.tsx:CardTileMetaProvider`, `CardTileFace`
  - `src/components/due-dates/card-due-date-badge.tsx:CardDueDateBadge` ←
    `card-overdue-rule.ts:isCardOverdue`, `due-date-label.ts:formatDueDateLabel`
- **Integration test:** `src/components/cards/card-tile-meta-row.test.tsx`,
  `src/components/due-dates/card-due-date-badge.test.tsx`,
  `src/components/due-dates/card-overdue-midnight.test.tsx`
- **E2E test:** `tests/due-date-overdue.spec.ts`

## Flow — Add, tick and delete checklist items

- **Entry point:** the "Checklist" section of the "Edit card" dialog (saves at once)
- **Code index:**
  - `src/components/checklists/card-checklist-editor.tsx:CardChecklistEditor` →
    `checklist-add-item-field.tsx`, `checklist-item-row.tsx`
  - `src/components/checklists/use-checklist-item-writes.ts:useChecklistItemWrites` ←
    `checklist-item-rules.ts:validateChecklistItemText`
  - `src/services/database/checklist-queries.ts:addChecklistItem`, `setChecklistItemDone`,
    `deleteChecklistItem`
- **Integration test:** `src/components/checklists/card-checklist-editor.test.tsx`,
  `checklist-delete-progress.test.tsx`, `checklist-save-failure.test.tsx`,
  `src/services/database/checklist-queries.test.ts`, `checklist-add-refusals.test.ts`
- **E2E test:** `tests/checklist-progress.spec.ts`

## Flow — See checklist progress on a tile

- **Entry point:** the open board (tile meta row)
- **Code index:**
  - `src/components/checklists/board-checklist-progress-context.tsx:BoardChecklistProgressProvider`
    ← `src/services/database/board-checklist-progress.ts:readBoardChecklistItems`
  - `src/components/checklists/use-pending-checklist-changes.ts:usePendingChecklistChanges`
  - `src/components/checklists/card-checklist-progress.tsx:CardChecklistProgress`
- **Integration test:** `src/components/cards/card-tile-meta-row.test.tsx`,
  `src/services/database/board-checklist-progress.test.ts`
- **E2E test:** `tests/checklist-progress.spec.ts`
- **Notes:** the tile and the editor read the same board state, so the tile count matches
  the editor even before a tick is saved.
