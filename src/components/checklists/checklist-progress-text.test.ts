import { describe, expect, it } from 'vitest'
import { formatChecklistProgress } from './checklist-progress-text'

// Tile text "{done} / {total}" with spaces around the slash; nothing at all when a card has
// no items (never "0 / 0").
describe('formatChecklistProgress', () => {
  it.each([
    [{ done: 1, total: 3 }, '1 / 3'],
    [{ done: 1, total: 2 }, '1 / 2'],
    [{ done: 0, total: 1 }, '0 / 1'],
    [{ done: 3, total: 3 }, '3 / 3'],
    [{ done: 37, total: 100 }, '37 / 100'],
  ])('test_AC_3_progress_%o_reads_%s', (progress, text) => {
    expect(formatChecklistProgress(progress)).toBe(text)
  })

  it('test_AC_4_a_card_with_no_items_has_no_progress_text', () => {
    expect(formatChecklistProgress({ done: 0, total: 0 })).toBeNull()
  })

  it('test_AC_4_a_card_missing_from_the_progress_map_has_no_progress_text', () => {
    expect(formatChecklistProgress(undefined)).toBeNull()
  })
})
