import { describe, expect, it } from 'vitest'
import {
  CHECKLIST_ITEM_LENGTH_MESSAGE,
  MAX_CHECKLIST_ITEM_LENGTH,
  validateChecklistItemText,
} from './checklist-item-rules'

// Item text is trimmed and must then be 1–200 characters (UTF-16 length, like card titles).
const TWO_HUNDRED = 'x'.repeat(200)
const TWO_HUNDRED_ONE = 'x'.repeat(201)

describe('validateChecklistItemText', () => {
  it('test_AC_4_limit_and_message_match_the_screen_copy', () => {
    expect(MAX_CHECKLIST_ITEM_LENGTH).toBe(200)
    expect(CHECKLIST_ITEM_LENGTH_MESSAGE).toBe('Item must be 1–200 characters')
  })

  it.each([
    ['empty', ''],
    ['three spaces', '   '],
    ['tabs and newlines only', '\t\n '],
    ['201 characters', TWO_HUNDRED_ONE],
    ['201 characters padded with spaces', `  ${TWO_HUNDRED_ONE} `],
  ])('test_AC_4_refuses_%s_text_with_the_length_error', (_case, rawText) => {
    expect(validateChecklistItemText(rawText)).toEqual({
      ok: false,
      error: expect.objectContaining({
        errorCode: 'CHECKLIST_ITEM_LENGTH',
        message: 'Item must be 1–200 characters',
      }),
    })
  })

  it.each([
    ['a short word', 'Draft', 'Draft'],
    ['a padded word', '  Review ', 'Review'],
    ['one character', 'a', 'a'],
    ['200 characters', TWO_HUNDRED, TWO_HUNDRED],
    ['200 characters padded with spaces', `   ${TWO_HUNDRED}  `, TWO_HUNDRED],
    ['text with inner spaces', ' Send to agency ', 'Send to agency'],
  ])('test_AC_4_accepts_%s_and_returns_it_trimmed', (_case, rawText, trimmed) => {
    expect(validateChecklistItemText(rawText)).toEqual({ ok: true, value: trimmed })
  })
})
