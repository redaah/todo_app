# src/components/board-filters/

The board filter: narrow the open board by search text, one label and one due state
(overdue, due this week, no date), with "X of Y cards". Filters only hide cards; they never
write or reorder. Screen spec: `roadmap/sprints/sprint-001/designs/F5-filters.md`; code design:
`roadmap/designs/F5-code-design.md`.

## Files

- `index.ts` — public API: `BoardFilterProvider`, `useBoardFilter`, `BoardFilterBar`,
  `NoCardsMatchBanner` (the rule and copy stay inside the folder)
- `board-card-filter-rule.ts` — pure rule: text in title or description (trimmed, case
  ignored, literal), one label, one due state; all must match; input order kept. The overdue
  rule comes in through `BoardCardFilterContext.isCardOverdue` (no import of `due-dates`)
- `board-filter-copy.ts` — every word of the bar, banner and hint; "X of Y cards" and
  "Filter results: X of Y."
- `board-filter-context.tsx` — `BoardFilterProvider`: the filter in React state (key it by
  board id, so a reload or another board clears it), `isCardShown`, counts, move hint state
- `use-board-filter-counts.ts` — shown and total cards from the board's saved cards, live
- `board-filter-bar.tsx` — `BoardFilterBar` (`role="search"`): search, "Label", "Due",
  count, "Clear filters", hint, hidden status
- `board-filter-bar-parts.tsx` — magnifier icon, "Clear filters to move cards" hint, the
  500ms "Filter results" announcement hook
- `no-cards-match-banner.tsx` — "No cards match" banner above the columns
- CSS: `board-filter-bar.module.css` (the bar), `blocked-move-hint.module.css` (the "Clear
  filters to move cards" hint), `no-cards-match-banner.module.css`
- `board-filter-test-board.ts` — test-only helpers (seed a board, pick options, read titles)
- `*.test.ts(x)` — rule (AC-1), search count (AC-2), no match (AC-3), board switch, blocked
  drags (AC-5)

## Dependencies

- `services/database`, `services/local-dates`. Never imports other component folders:
  `src/board-filter-wiring.tsx` feeds it labels, today and the overdue rule, and passes
  `isCardShown` / `reportBlockedCardMove` to the card lists.

## Conventions

- Hidden cards render no `<li>`; column header counts keep saved totals.
- While a filter is active, cards cannot be dragged (columns can); each try shows the hint.
- "Filter active" means trimmed text, a label or a due state; '   ' is no filter.
