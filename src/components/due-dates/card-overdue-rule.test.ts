import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { formatLocalDate } from '../../services/local-dates'
import { isCardOverdue } from './card-overdue-rule'

// Today is '2026-03-10'. Board columns: 'todo' (first), 'doing', 'done' (last).
// A one-column board has only 'solo', which is also its last column.
// Every case runs with the process timezone set to New York and to Tokyo: the rule compares
// 'YYYY-MM-DD' strings, so the answer must not move with the clock's zone.
const TODAY = '2026-03-10'
const LAST_COLUMN_ID = 'done'
const ORIGINAL_TIME_ZONE = process.env.TZ
const EXPECTED_OFFSET_MINUTES = { 'America/New_York': 240, 'Asia/Tokyo': -540 } as const

for (const timeZone of ['America/New_York', 'Asia/Tokyo'] as const) {
  describe(`isCardOverdue with TZ=${timeZone}`, () => {
    beforeEach(() => {
      process.env.TZ = timeZone
    })

    afterEach(() => {
      if (ORIGINAL_TIME_ZONE === undefined) delete process.env.TZ
      else process.env.TZ = ORIGINAL_TIME_ZONE
    })

    it('test_AC_1_the_timezone_switch_took_effect', () => {
      const offset = new Date('2026-03-10T12:00:00Z').getTimezoneOffset()
      expect(offset).toBe(EXPECTED_OFFSET_MINUTES[timeZone])
    })

    it('test_AC_1_due_yesterday_outside_the_last_column_is_overdue', () => {
      expect(
        isCardOverdue({ dueDate: '2026-03-09', columnId: 'todo' }, LAST_COLUMN_ID, TODAY),
      ).toBe(true)
      expect(
        isCardOverdue({ dueDate: '2026-03-09', columnId: 'doing' }, LAST_COLUMN_ID, TODAY),
      ).toBe(true)
    })

    it('test_AC_1_due_last_year_or_last_month_is_overdue', () => {
      expect(
        isCardOverdue({ dueDate: '2025-12-31', columnId: 'todo' }, LAST_COLUMN_ID, TODAY),
      ).toBe(true)
      expect(
        isCardOverdue({ dueDate: '2026-02-28', columnId: 'todo' }, LAST_COLUMN_ID, TODAY),
      ).toBe(true)
    })

    it.each([
      ['due today', { dueDate: '2026-03-10', columnId: 'todo' }, LAST_COLUMN_ID],
      ['due tomorrow', { dueDate: '2026-03-11', columnId: 'todo' }, LAST_COLUMN_ID],
      ['due next year', { dueDate: '2027-01-01', columnId: 'todo' }, LAST_COLUMN_ID],
      ['due yesterday in the last column', { dueDate: '2026-03-09', columnId: 'done' }, 'done'],
      ['with no due date', { dueDate: null, columnId: 'todo' }, LAST_COLUMN_ID],
      ['due yesterday on a one-column board', { dueDate: '2026-03-09', columnId: 'solo' }, 'solo'],
      ['due yesterday on a board with no columns', { dueDate: '2026-03-09', columnId: 'x' }, null],
    ])('test_AC_1_a_card_%s_is_not_overdue', (_case, card, lastColumnId) => {
      expect(isCardOverdue(card, lastColumnId, TODAY)).toBe(false)
    })

    it('test_AC_1_formatLocalDate_reads_the_local_calendar_day', () => {
      const moment = new Date('2026-03-10T03:30:00Z')
      const expected = timeZone === 'America/New_York' ? '2026-03-09' : '2026-03-10'
      expect(formatLocalDate(moment)).toBe(expected)
    })
  })
}
