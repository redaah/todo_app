# E2E flows — Board filters

Format and template: `../e2e-flows.md`.

## Flow — Search and filter the open board's cards

- **Entry point:** the "Filter cards" bar above the columns (search field, "Label", "Due")
- **Code index:**
  - `src/lanes-app.tsx:LanesApp` → `src/board-filter-wiring.tsx:WiredBoardFilterProvider`,
    `WiredBoardFilterBar`
  - `src/components/board-filters/board-filter-context.tsx:BoardFilterProvider`,
    `useBoardFilter` ← `board-card-filter-rule.ts:matchesBoardCardFilter` ←
    `src/services/local-dates/local-week-end.ts:readLocalWeekEnd`,
    `src/components/due-dates/card-overdue-rule.ts:isCardOverdue`
  - `src/components/board-filters/board-filter-bar.tsx:BoardFilterBar` (count, "Clear filters",
    announcement) ← `use-board-filter-counts.ts:useBoardFilterCounts`
  - `src/board-filter-wiring.tsx:FilteredColumnCardList` →
    `src/components/cards/column-card-list.tsx:ColumnCardList` (`isCardShown`)
  - `src/components/board-filters/no-cards-match-banner.tsx:NoCardsMatchBanner`
- **Integration test:** `src/components/board-filters/board-card-filter-rule.test.ts`,
  `board-search-count.test.tsx`, `board-filter-no-match.test.tsx`,
  `board-filter-board-switch.test.tsx`, `src/services/local-dates/local-week-end.test.ts`
- **E2E test:** `tests/board-filters.spec.ts`
- **Notes:** the filter lives in React state only (never saved) and resets when another
  board opens; column header counts keep the saved totals.

## Flow — A card move is blocked while a filter is active

- **Entry point:** dragging a card (mouse, touch hold or Space) with a filter active
- **Code index:**
  - `src/board-filter-wiring.tsx:FilteredColumnCardList` (`onBlockedCardMove`)
  - `src/components/cards/sortable-card-tile.tsx:SortableCardTile` →
    `use-blocked-card-move.ts:useBlockedCardMove`
  - `src/services/drag-and-drop/use-board-sortable-item.ts:useBoardSortableItem`
    (`isDragDisabled`)
  - `src/components/board-filters/board-filter-bar-parts.tsx:BlockedMoveHint`
    ("Clear filters to move cards")
- **Integration test:** `src/components/board-filters/filtered-drag-blocked.test.tsx`
- **E2E test:** `tests/board-filters.spec.ts`
