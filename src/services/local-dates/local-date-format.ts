/** A calendar day in the user's local time, written 'YYYY-MM-DD'. */
export type LocalDate = string

function padTwoDigits(value: number): string {
  return String(value).padStart(2, '0')
}

/** The local calendar day of a moment. Uses local getters, never `toISOString` (that is UTC). */
export function formatLocalDate(moment: Date): LocalDate {
  const year = String(moment.getFullYear()).padStart(4, '0')
  return `${year}-${padTwoDigits(moment.getMonth() + 1)}-${padTwoDigits(moment.getDate())}`
}

/**
 * The day `days` after `date` (negative goes back). Pre: `date` is 'YYYY-MM-DD'.
 * Builds a local Date from parts, never adds milliseconds, so daylight saving changes
 * cannot shift the result by a day.
 */
export function addDaysToLocalDate(date: LocalDate, days: number): LocalDate {
  const [year, month, day] = date.split('-').map(Number)
  if (year === undefined || month === undefined || day === undefined) {
    throw new Error(`Not a local date: ${date}`)
  }
  return formatLocalDate(new Date(year, month - 1, day + days))
}
