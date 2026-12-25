import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { formatDueDateLabel, formatDueDateSpoken, OVERDUE_BADGE_TEXT } from './due-date-label'

// Tile text "Mar 9" in the current year, "Mar 9, 2027" in any other year; hidden text
// "March 9, 2026" (always with the year). Built from the string's parts, so the day never
// shifts: `new Date('2026-03-09')` is UTC midnight, which is March 8 in New York.
const ORIGINAL_TIME_ZONE = process.env.TZ

for (const timeZone of ['America/New_York', 'Asia/Tokyo'] as const) {
  describe(`due date labels with TZ=${timeZone}`, () => {
    beforeEach(() => {
      process.env.TZ = timeZone
    })

    afterEach(() => {
      if (ORIGINAL_TIME_ZONE === undefined) delete process.env.TZ
      else process.env.TZ = ORIGINAL_TIME_ZONE
    })

    it.each([
      ['2026-03-09', 'Mar 9'],
      ['2026-03-10', 'Mar 10'],
      ['2026-01-01', 'Jan 1'],
      ['2026-12-31', 'Dec 31'],
    ])('test_AC_2_due_%s_in_the_current_year_shows_%s', (dueDate, label) => {
      expect(formatDueDateLabel(dueDate, '2026-03-10')).toBe(label)
    })

    it.each([
      ['2027-03-09', 'Mar 9, 2027'],
      ['2025-12-31', 'Dec 31, 2025'],
      ['2027-01-01', 'Jan 1, 2027'],
    ])('test_AC_2_due_%s_in_another_year_shows_%s', (dueDate, label) => {
      expect(formatDueDateLabel(dueDate, '2026-03-10')).toBe(label)
    })

    it('test_AC_2_the_year_is_compared_with_today_not_the_real_clock', () => {
      expect(formatDueDateLabel('2026-03-09', '2027-06-01')).toBe('Mar 9, 2026')
      expect(formatDueDateLabel('2027-03-09', '2027-06-01')).toBe('Mar 9')
    })

    it.each([
      ['2026-03-09', 'March 9, 2026'],
      ['2026-01-01', 'January 1, 2026'],
      ['2027-12-31', 'December 31, 2027'],
    ])('test_AC_2_spoken_date_for_%s_is_%s', (dueDate, spoken) => {
      expect(formatDueDateSpoken(dueDate)).toBe(spoken)
    })
  })
}

describe('OVERDUE_BADGE_TEXT', () => {
  it('test_AC_2_badge_copy_is_overdue', () => {
    expect(OVERDUE_BADGE_TEXT).toBe('Overdue')
  })
})
