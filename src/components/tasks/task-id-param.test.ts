import { describe, expect, it } from 'vitest'
import { parseTaskIdParam } from './task-id-param.js'

describe('parseTaskIdParam', () => {
  it('test_AC_2_plain_digits_parse_to_the_task_id', () => {
    expect(parseTaskIdParam('1')).toBe(1)
    expect(parseTaskIdParam('999')).toBe(999)
    expect(parseTaskIdParam('9007199254740991')).toBe(Number.MAX_SAFE_INTEGER)
  })

  it.each(['abc', '', '0', '-1', '1.5', '01', '1e3', ' 1', '1 ', '+1', '0x1', '9007199254740993'])(
    'test_AC_4_rejects_non_canonical_id_%j',
    (rawTaskId) => {
      expect(parseTaskIdParam(rawTaskId)).toBeUndefined()
    },
  )
})
