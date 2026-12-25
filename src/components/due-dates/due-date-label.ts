import type { LocalDate } from '../../services/local-dates'

export const OVERDUE_BADGE_TEXT = 'Overdue'

const SHORT_DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})
const FULL_DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

/**
 * The UTC moment of a 'YYYY-MM-DD' day, built from its parts, for formatting with
 * `timeZone: 'UTC'` (never `new Date('YYYY-MM-DD')` read in local time: it shifts the day).
 */
function toUtcMoment(date: LocalDate): Date {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
  const moment = new Date(Date.UTC(2000, month - 1, day))
  moment.setUTCFullYear(year)
  return moment
}

function readYear(date: LocalDate): string {
  return date.slice(0, 4)
}

/** Tile text: "Mar 9" when due in today's year, "Mar 9, 2027" in any other year. */
export function formatDueDateLabel(dueDate: LocalDate, today: LocalDate): string {
  const shortDate = SHORT_DATE_FORMAT.format(toUtcMoment(dueDate))
  return readYear(dueDate) === readYear(today) ? shortDate : `${shortDate}, ${readYear(dueDate)}`
}

/** Screen reader text: "March 9, 2026" (always with the year). */
export function formatDueDateSpoken(dueDate: LocalDate): string {
  return FULL_DATE_FORMAT.format(toUtcMoment(dueDate))
}
