import { describe, expect, it } from 'vitest'
import { LABEL_COLOUR_NAMES } from './label-colour-names'
import {
  LABEL_NAME_LENGTH_MESSAGE,
  LABEL_NAME_TAKEN_MESSAGE,
  MAX_LABEL_NAME_LENGTH,
  validateLabelName,
} from './label-name-rules'

// The board already has 'Urgent' and 'Docs'. Names are trimmed; duplicates ignore case.
// Length is the trimmed string's .length (UTF-16 units), the same as card titles (F3):
// 30 plain characters pass, 31 are refused. Emoji are deliberately not tested.
const BOARD_LABELS = [
  { id: 'label-urgent', name: 'Urgent' },
  { id: 'label-docs', name: 'Docs' },
]
const THIRTY = 'n'.repeat(30)
const THIRTY_ONE = 'n'.repeat(31)

describe('validateLabelName', () => {
  it('test_AC_6_label_name_limit_and_messages_match_the_screen_copy', () => {
    expect(MAX_LABEL_NAME_LENGTH).toBe(30)
    expect(LABEL_NAME_LENGTH_MESSAGE).toBe('Label name must be 1–30 characters')
    expect(LABEL_NAME_TAKEN_MESSAGE).toBe('A label with this name already exists')
  })

  it.each([
    ['empty', ''],
    ['spaces only', '   '],
    ['tabs and newlines only', '\t \n'],
    ['31 characters', THIRTY_ONE],
    ['31 characters padded with spaces', `  ${THIRTY_ONE}  `],
    ['31 accented characters', 'é'.repeat(31)],
  ])('test_AC_6_refuses_a_%s_name_with_the_length_message', (_case, rawName) => {
    expect(validateLabelName(rawName, BOARD_LABELS)).toEqual({
      ok: false,
      error: expect.objectContaining({
        errorCode: 'LABEL_NAME_LENGTH',
        message: 'Label name must be 1–30 characters',
      }),
    })
  })

  it.each([
    ['lower case', 'urgent'],
    ['upper case', 'URGENT'],
    ['the same name padded with spaces', '  Urgent '],
    ['the other existing label in mixed case', 'dOCS'],
  ])('test_AC_6_refuses_a_duplicate_in_%s_with_the_taken_message', (_case, rawName) => {
    expect(validateLabelName(rawName, BOARD_LABELS)).toEqual({
      ok: false,
      error: expect.objectContaining({
        errorCode: 'LABEL_NAME_TAKEN',
        message: 'A label with this name already exists',
      }),
    })
  })

  it.each([
    ['a new short name', 'Bug', 'Bug'],
    ['30 characters', THIRTY, THIRTY],
    ['30 characters padded with spaces', `   ${THIRTY} `, THIRTY],
    ['a padded name with an inner space', '  Needs review ', 'Needs review'],
    ['a name that only starts like an existing one', 'Urgently', 'Urgently'],
  ])('test_AC_6_accepts_%s_and_returns_it_trimmed', (_case, rawName, trimmedName) => {
    expect(validateLabelName(rawName, BOARD_LABELS)).toEqual({ ok: true, value: trimmedName })
  })

  it('test_AC_6_accepts_urgent_on_a_board_with_no_labels', () => {
    expect(validateLabelName('urgent', [])).toEqual({ ok: true, value: 'urgent' })
  })
})

describe('LABEL_COLOUR_NAMES', () => {
  it('test_AC_4_names_the_six_fixed_colours_in_palette_order', () => {
    expect(Object.entries(LABEL_COLOUR_NAMES)).toEqual([
      ['red', 'Red'],
      ['orange', 'Orange'],
      ['yellow', 'Yellow'],
      ['green', 'Green'],
      ['blue', 'Blue'],
      ['purple', 'Purple'],
    ])
  })
})
