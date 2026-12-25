import { describe, expect, it } from 'vitest'
import {
  BOARD_NAME_LENGTH_MESSAGE,
  MAX_BOARD_NAME_LENGTH,
  validateBoardName,
} from './board-name-rules'

const SIXTY_CHARACTERS = 'n'.repeat(60)
const SIXTY_ONE_CHARACTERS = 'n'.repeat(61)

describe('validateBoardName', () => {
  it('test_AC_3_board_name_limits_and_message_match_the_screen_copy', () => {
    expect(MAX_BOARD_NAME_LENGTH).toBe(60)
    expect(BOARD_NAME_LENGTH_MESSAGE).toBe('Board name must be 1–60 characters')
  })

  it.each([
    ['empty', ''],
    ['spaces only', '   '],
    ['tabs and newlines only', '\t \n'],
    ['61 characters', SIXTY_ONE_CHARACTERS],
    ['61 characters padded with spaces', `   ${SIXTY_ONE_CHARACTERS}   `],
    ['61 accented characters', 'é'.repeat(61)],
  ])('test_AC_3_refuses_a_%s_name_with_the_length_message', (_case, rawName) => {
    expect(validateBoardName(rawName)).toEqual({
      ok: false,
      error: expect.objectContaining({
        errorCode: 'BOARD_NAME_LENGTH',
        message: 'Board name must be 1–60 characters',
      }),
    })
  })

  it.each([
    ['a single character', 'A', 'A'],
    ['60 characters', SIXTY_CHARACTERS, SIXTY_CHARACTERS],
    ['60 characters padded with spaces', `  ${SIXTY_CHARACTERS}  `, SIXTY_CHARACTERS],
    ['a padded name with an inner space', '  Q3 plan  ', 'Q3 plan'],
    ['60 accented characters', 'é'.repeat(60), 'é'.repeat(60)],
  ])('test_AC_3_accepts_%s_and_returns_it_trimmed', (_case, rawName, trimmedName) => {
    expect(validateBoardName(rawName)).toEqual({ ok: true, value: trimmedName })
  })
})
