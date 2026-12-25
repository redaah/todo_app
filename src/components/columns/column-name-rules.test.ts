import { describe, expect, it } from 'vitest'
import {
  COLUMN_NAME_LENGTH_MESSAGE,
  MAX_COLUMN_NAME_LENGTH,
  validateColumnName,
} from './column-name-rules'

const SIXTY_CHARACTERS = 'c'.repeat(60)
const SIXTY_ONE_CHARACTERS = 'c'.repeat(61)

describe('validateColumnName', () => {
  it('test_AC_2_column_name_limit_and_message_match_the_screen_copy', () => {
    expect(MAX_COLUMN_NAME_LENGTH).toBe(60)
    expect(COLUMN_NAME_LENGTH_MESSAGE).toBe('Column name must be 1–60 characters')
  })

  it.each([
    ['empty', ''],
    ['spaces only', '   '],
    ['tabs and newlines only', '\t \n'],
    ['61 characters', SIXTY_ONE_CHARACTERS],
    ['61 characters padded with spaces', `   ${SIXTY_ONE_CHARACTERS}   `],
  ])('test_AC_2_refuses_a_%s_name_with_the_length_message', (_case, rawName) => {
    expect(validateColumnName(rawName)).toEqual({
      ok: false,
      error: expect.objectContaining({
        errorCode: 'COLUMN_NAME_LENGTH',
        message: 'Column name must be 1–60 characters',
      }),
    })
  })

  it.each([
    ['a single character', 'A', 'A'],
    ['60 characters', SIXTY_CHARACTERS, SIXTY_CHARACTERS],
    ['60 characters padded with spaces', `  ${SIXTY_CHARACTERS}  `, SIXTY_CHARACTERS],
    ['a padded name with an inner space', '  In review ', 'In review'],
  ])('test_AC_2_accepts_%s_and_returns_it_trimmed', (_case, rawName, trimmedName) => {
    expect(validateColumnName(rawName)).toEqual({ ok: true, value: trimmedName })
  })
})
