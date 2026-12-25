import { describe, expect, it } from 'vitest'
import {
  CARD_LIMIT_RANGE_MESSAGE,
  MAX_CARD_LIMIT,
  MIN_CARD_LIMIT,
  validateColumnCardLimit,
} from './column-card-limit-rules'

describe('validateColumnCardLimit', () => {
  it('test_AC_2_card_limit_range_and_message_match_the_screen_copy', () => {
    expect(MIN_CARD_LIMIT).toBe(1)
    expect(MAX_CARD_LIMIT).toBe(99)
    expect(CARD_LIMIT_RANGE_MESSAGE).toBe('Limit must be a whole number from 1 to 99')
  })

  it.each([
    ['zero', '0'],
    ['a negative number', '-1'],
    ['one over the maximum', '100'],
    ['a decimal', '2.5'],
    ['exponent notation', '1e1'],
    ['letters', 'abc'],
    ['a plus sign', '+5'],
    ['a padded zero', ' 0 '],
    ['a large number', '1000000'],
  ])('test_AC_2_refuses_%s_with_the_limit_message', (_case, rawLimit) => {
    expect(validateColumnCardLimit(rawLimit)).toEqual({
      ok: false,
      error: expect.objectContaining({
        errorCode: 'CARD_LIMIT_RANGE',
        message: 'Limit must be a whole number from 1 to 99',
      }),
    })
  })

  it.each([
    ['an empty limit', ''],
    ['a blank limit', '   '],
  ])('test_AC_2_accepts_%s_as_no_limit', (_case, rawLimit) => {
    expect(validateColumnCardLimit(rawLimit)).toEqual({ ok: true, value: null })
  })

  it.each([
    ['the minimum', '1', 1],
    ['the maximum', '99', 99],
    ['a leading zero', '01', 1],
    ['a padded number', ' 5 ', 5],
  ])('test_AC_2_accepts_%s_as_a_number', (_case, rawLimit, limit) => {
    expect(validateColumnCardLimit(rawLimit)).toEqual({ ok: true, value: limit })
  })
})
