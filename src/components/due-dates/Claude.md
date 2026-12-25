# src/components/due-dates/

A card's due date: the overdue rule, the tile's date and "Overdue" badge, and the editor's
"Due date" field. Screen spec: `roadmap/sprints/sprint-001/designs/F9-due-dates-checklists.md`;
code design: `roadmap/designs/F9-code-design.md`.

## Files

- `index.ts` — public API: `isCardOverdue`, `BoardDueDatesProvider`,
  `useBoardDueDates`, `CardDueDateBadge`, `CardDueDateField`
- `card-overdue-rule.ts` — `isCardOverdue`: due before today and not in the board's last
  column (pure string compare; F5 reuses it)
- `due-date-label.ts` — "Mar 9" / "Mar 9, 2027" for tiles, "March 9, 2026" for screen
  readers, `OVERDUE_BADGE_TEXT`
- `board-due-dates-context.tsx` — `BoardDueDatesProvider`: today (rolls over at midnight) and
  the open board's last column, live
- `card-due-date-badge.tsx` — tile date, visible "Overdue" badge (its id is in the tile's
  description), hidden "Due March 9, 2026." text; follows the column the tile is drawn in
- `card-due-date-field.tsx` — native date input plus "Clear due date"; '' means null; Enter
  never saves the card
- `due-dates.module.css` — tile date and badge (warning tokens), editor field
- `*.test.ts(x)` — rule, labels, badge, field, draft save/cancel, midnight rollover

## Dependencies

- `services/database`, `services/local-dates`. Never imports other component folders:
  `lanes-app.tsx` passes the badge to the tiles and the field to the card editor.

## Conventions

- Dates are local 'YYYY-MM-DD' strings; never `new Date('YYYY-MM-DD')` (that is UTC).
- The due date is part of the editor draft: only "Save" writes it; Cancel throws it away.
- "Overdue" appears once per tile (the badge) and never in the editor.
