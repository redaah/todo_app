import { describe, expect, it } from 'vitest'
import {
  CARD_TITLE_LENGTH_MESSAGE,
  MAX_CARD_TITLE_LENGTH,
  validateCardTitle,
} from './card-title-rules'

const ONE_HUNDRED_TWENTY = 't'.repeat(120)
const ONE_HUNDRED_TWENTY_ONE = 't'.repeat(121)

describe('validateCardTitle', () => {
  it('test_AC_2_card_title_limit_and_message_match_the_screen_copy', () => {
    expect(MAX_CARD_TITLE_LENGTH).toBe(120)
    expect(CARD_TITLE_LENGTH_MESSAGE).toBe('Card title must be 1–120 characters')
  })

  it.each([
    ['empty', ''],
    ['spaces only', '   '],
    ['tabs and newlines only', '\t \n'],
    ['121 characters', ONE_HUNDRED_TWENTY_ONE],
    ['121 characters padded with spaces', `   ${ONE_HUNDRED_TWENTY_ONE}   `],
    ['121 accented characters', 'é'.repeat(121)],
  ])('test_AC_2_refuses_a_%s_title_with_the_length_message', (_case, rawTitle) => {
    expect(validateCardTitle(rawTitle)).toEqual({
      ok: false,
      error: expect.objectContaining({
        errorCode: 'CARD_TITLE_LENGTH',
        message: 'Card title must be 1–120 characters',
      }),
    })
  })

  it.each([
    ['a single character', 'A', 'A'],
    ['120 characters', ONE_HUNDRED_TWENTY, ONE_HUNDRED_TWENTY],
    ['120 characters padded with spaces', `  ${ONE_HUNDRED_TWENTY}   `, ONE_HUNDRED_TWENTY],
    ['a padded title with inner spaces', '  Write press release ', 'Write press release'],
    ['120 accented characters', 'é'.repeat(120), 'é'.repeat(120)],
  ])('test_AC_2_accepts_%s_and_returns_it_trimmed', (_case, rawTitle, trimmedTitle) => {
    expect(validateCardTitle(rawTitle)).toEqual({ ok: true, value: trimmedTitle })
  })
})
