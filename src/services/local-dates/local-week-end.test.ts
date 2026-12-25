import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readLocalWeekEnd } from './index'

// Weeks run Monday–Sunday: the week end is the Sunday on or after today (today itself on a
// Sunday). 2026-03-11 is a Wednesday. Every case runs with the process timezone set to New York
// (summer time starts Sunday 2026-03-08) and to Tokyo: the answer must not move with the zone.
const ORIGINAL_TIME_ZONE = process.env.TZ
const EXPECTED_OFFSET_MINUTES = { 'America/New_York': 240, 'Asia/Tokyo': -540 } as const

for (const timeZone of ['America/New_York', 'Asia/Tokyo'] as const) {
  describe(`readLocalWeekEnd with TZ=${timeZone}`, () => {
    beforeEach(() => {
      process.env.TZ = timeZone
    })

    afterEach(() => {
      if (ORIGINAL_TIME_ZONE === undefined) delete process.env.TZ
      else process.env.TZ = ORIGINAL_TIME_ZONE
    })

    it('test_AC_1_the_timezone_switch_took_effect', () => {
      const offset = new Date('2026-03-11T12:00:00Z').getTimezoneOffset()
      expect(offset).toBe(EXPECTED_OFFSET_MINUTES[timeZone])
    })

    it('test_AC_1_wednesday_2026_03_11_ends_on_sunday_2026_03_15', () => {
      expect(readLocalWeekEnd('2026-03-11')).toBe('2026-03-15')
    })

    it('test_AC_1_sunday_2026_03_15_ends_on_itself', () => {
      expect(readLocalWeekEnd('2026-03-15')).toBe('2026-03-15')
    })

    it('test_AC_1_monday_2026_03_16_ends_on_the_next_sunday_2026_03_22', () => {
      expect(readLocalWeekEnd('2026-03-16')).toBe('2026-03-22')
    })

    it.each([
      ['a Monday in the week summer time starts', '2026-03-02', '2026-03-08'],
      ['a Saturday before a month end', '2026-03-28', '2026-03-29'],
      ['a Thursday whose Sunday is in the next month', '2026-04-30', '2026-05-03'],
      ['a Thursday whose Sunday is in the next year', '2026-12-31', '2027-01-03'],
      ['a leap day (Thursday)', '2024-02-29', '2024-03-03'],
    ])('test_AC_1_%s_ends_on_its_sunday', (_case, today, expected) => {
      expect(readLocalWeekEnd(today)).toBe(expected)
    })
  })
}
