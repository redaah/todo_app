import { describe, expect, it } from 'vitest'
import { isLocalDate } from './index'

// A LocalDate is 'YYYY-MM-DD', zero-padded, and a real calendar day. updateCardDetails (F9)
// and the backup import (F6) refuse anything else.
describe('isLocalDate', () => {
  it.each([
    ['an ordinary day', '2026-03-09'],
    ['the first day of a year', '2026-01-01'],
    ['the last day of a year', '2026-12-31'],
    ['29 February in a leap year', '2024-02-29'],
    ['30 April', '2026-04-30'],
  ])('test_AC_1_accepts_%s', (_case, value) => {
    expect(isLocalDate(value)).toBe(true)
  })

  it.each([
    ['29 February in a common year', '2026-02-29'],
    ['31 April', '2026-04-31'],
    ['month 13', '2026-13-01'],
    ['month 00', '2026-00-10'],
    ['day 00', '2026-03-00'],
    ['day 32', '2026-01-32'],
    ['no zero padding', '2026-3-9'],
    ['a US-style date', '03/09/2026'],
    ['a date with a time', '2026-03-09T00:00'],
    ['leading space', ' 2026-03-09'],
    ['trailing space', '2026-03-09 '],
    ['an empty string', ''],
    ['a five-digit year', '20260-03-09'],
  ])('test_AC_1_refuses_%s', (_case, value) => {
    expect(isLocalDate(value)).toBe(false)
  })

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['a number', 20260309],
    ['a Date', new Date(2026, 2, 9)],
    ['an object', { year: 2026 }],
  ])('test_AC_1_refuses_%s_that_is_not_a_string', (_case, value) => {
    expect(isLocalDate(value)).toBe(false)
  })
})
