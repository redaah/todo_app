import { addDaysToLocalDate, type LocalDate } from './local-date-format'

const DAYS_IN_WEEK = 7

/**
 * The last day of `today`'s week, where weeks run Monday to Sunday: the Sunday on or after
 * `today` (today itself on a Sunday). Pre: `today` is a valid 'YYYY-MM-DD'.
 * The weekday comes from `Date.UTC`, so the process timezone and daylight saving never move it.
 */
export function readLocalWeekEnd(today: LocalDate): LocalDate {
  const [year, month, day] = today.split('-').map(Number)
  if (year === undefined || month === undefined || day === undefined) {
    throw new Error(`Not a local date: ${today}`)
  }
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  const daysToSunday = (DAYS_IN_WEEK - weekday) % DAYS_IN_WEEK // getUTCDay: 0 is Sunday
  return addDaysToLocalDate(today, daysToSunday)
}
