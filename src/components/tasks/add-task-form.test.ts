import { describe, expect, it } from 'vitest'
import {
  MAX_TASK_TITLE_CODE_POINTS,
  TITLE_REQUIRED_MESSAGE,
  TITLE_TOO_LONG_MESSAGE,
  validateTaskTitle,
} from './add-task-form.js'

const REQUIRED = { errorCode: 'TASK_TITLE_REQUIRED', message: 'Title is required' }
const TOO_LONG = {
  errorCode: 'TASK_TITLE_TOO_LONG',
  message: 'Title must be 200 characters or fewer',
}

describe('validateTaskTitle', () => {
  it('test_AC_2_missing_empty_or_blank_title_is_required', () => {
    for (const rawTitle of [undefined, '', '   ', '\t\n ']) {
      const result = validateTaskTitle(rawTitle)
      expect(result.ok).toBe(false)
      if (!result.ok) expect(result.error).toMatchObject(REQUIRED)
    }
  })

  it('test_AC_3_201_ascii_or_201_emoji_is_too_long', () => {
    for (const rawTitle of ['a'.repeat(201), '😀'.repeat(201)]) {
      const result = validateTaskTitle(rawTitle)
      expect(result.ok).toBe(false)
      if (!result.ok) expect(result.error).toMatchObject(TOO_LONG)
    }
  })

  it('test_AC_4_trims_spaces_tabs_and_newlines', () => {
    expect(validateTaskTitle('  Buy milk  ')).toEqual({ ok: true, title: 'Buy milk' })
    expect(validateTaskTitle('\tBuy milk\n')).toEqual({ ok: true, title: 'Buy milk' })
  })

  it('test_AC_5_200_ascii_or_200_emoji_is_accepted', () => {
    expect(validateTaskTitle('a'.repeat(200))).toEqual({ ok: true, title: 'a'.repeat(200) })
    const emoji = '😀'.repeat(200)
    expect(validateTaskTitle(`  ${emoji}  `)).toEqual({ ok: true, title: emoji })
  })

  it('test_AC_5_exported_copy_and_limit_match_screen_spec', () => {
    expect(MAX_TASK_TITLE_CODE_POINTS).toBe(200)
    expect(TITLE_REQUIRED_MESSAGE).toBe('Title is required')
    expect(TITLE_TOO_LONG_MESSAGE).toBe('Title must be 200 characters or fewer')
  })
})
