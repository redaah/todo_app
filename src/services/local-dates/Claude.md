# src/services/local-dates/

Calendar days in the user's local time, as 'YYYY-MM-DD' strings (`LocalDate`).

## Files

- `index.ts` — public API: `LocalDate`, `formatLocalDate`, `addDaysToLocalDate`,
  `isLocalDate`, `readLocalWeekEnd`, `useLocalToday`
- `local-date-format.ts` — formatting and day arithmetic
- `local-week-end.ts` — `readLocalWeekEnd`: the Sunday on or after a day (weeks run Monday to
  Sunday); a calendar helper, used by the board filter's "Due this week"
- `local-date-validation.ts` — `isLocalDate`: zero-padded 'YYYY-MM-DD' that is a real day
  (card due dates and backup import refuse anything else)
- `use-local-today.ts` — `useLocalToday`: today's local day, read again just after each local
  midnight and on window focus or `visibilitychange`

## Conventions

- Never use `toISOString` for a day (it is UTC) and never add milliseconds for day maths
  (daylight saving): build `new Date(y, m - 1, d + days)` instead.
- No business rules here (overdue and due-this-week live in components).
