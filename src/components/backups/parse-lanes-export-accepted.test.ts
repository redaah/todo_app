import { describe, expect, it } from 'vitest'
import { REAL_LANES_EXPORT_RULES } from './lanes-export-rules.fixture'
import { parseLanesExport } from './parse-lanes-export'
import {
  TWO_BOARD_LANES_EXPORT,
  toLanesExportText,
  withFileChange,
} from './two-board-lanes-export.fixture'

// Files the checker accepts, and the normalised file it returns: trimmed values (validator
// output), label names matched exactly after trimming, repeated names on a card collapsed,
// and only the named fields (extra keys are ignored and never copied).
type FileShape = typeof TWO_BOARD_LANES_EXPORT
const BOARD_1_CARD_1 = 'boards.0.columns.0.cards.0'

function parseFile(file: unknown) {
  return parseLanesExport(toLanesExportText(file), REAL_LANES_EXPORT_RULES)
}

function paddedCopy(): FileShape {
  const file = structuredClone(TWO_BOARD_LANES_EXPORT)
  const board = file.boards[0]
  const column = board.columns[0]
  const card = column.cards[0]
  board.name = '  Launch plan '
  board.labels[2].name = ' Urgent '
  column.name = '\tTo do  '
  card.title = '  Write press release '
  card.labelNames = [' Urgent ', 'design ']
  card.checklistItems[1].text = ' Check facts  '
  return file
}

describe('parseLanesExport accepted files', () => {
  it('test_AC_2_a_normalised_file_comes_back_unchanged', () => {
    expect(parseLanesExport(toLanesExportText(), REAL_LANES_EXPORT_RULES)).toEqual({
      ok: true,
      value: TWO_BOARD_LANES_EXPORT,
    })
  })

  it('test_AC_2_padded_names_titles_and_items_are_trimmed', () => {
    expect(parseFile(paddedCopy())).toEqual({ ok: true, value: TWO_BOARD_LANES_EXPORT })
  })

  it('test_AC_2_a_padded_card_label_name_matches_an_exact_label_after_trimming', () => {
    const file = withFileChange(`${BOARD_1_CARD_1}.labelNames`, ['  Urgent', 'design'])

    expect(parseFile(file)).toEqual({ ok: true, value: TWO_BOARD_LANES_EXPORT })
  })

  it('test_AC_2_a_label_name_repeated_on_one_card_is_kept_once', () => {
    const file = withFileChange(`${BOARD_1_CARD_1}.labelNames`, ['Urgent', ' Urgent', 'design'])

    expect(parseFile(file)).toEqual({ ok: true, value: TWO_BOARD_LANES_EXPORT })
  })

  it('test_AC_2_extra_keys_are_ignored_and_not_copied', () => {
    const file = withFileChange('boards.0.columns.0.colour', 'teal') as Record<string, unknown>
    file.exportedAt = '2026-03-10T12:00:00Z'
    ;(file.boards as Record<string, unknown>[])[1].id = 'b-2'

    expect(parseFile(file)).toEqual({ ok: true, value: TWO_BOARD_LANES_EXPORT })
  })

  it('test_AC_2_a_file_with_no_boards_is_accepted', () => {
    expect(parseFile({ format: 'lanes-export', version: 1, boards: [] })).toEqual({
      ok: true,
      value: { format: 'lanes-export', version: 1, boards: [] },
    })
  })

  // The design checks names with each item's own validator, so each length cap applies as is.
  it.each([
    ['a 60-character board name', 'boards.0.name', 'b'.repeat(60)],
    ['a 60-character column name', 'boards.0.columns.1.name', 'c'.repeat(60)],
    ['a 120-character card title', `${BOARD_1_CARD_1}.title`, 't'.repeat(120)],
    ['a 30-character label name', 'boards.0.labels.1.name', 'n'.repeat(30)],
    ['a 200-character checklist item', `${BOARD_1_CARD_1}.checklistItems.0.text`, 'x'.repeat(200)],
  ])('test_AC_2_%s_at_the_cap_is_accepted', (_case, path, value) => {
    const file = withFileChange(path, value)

    expect(parseFile(file)).toEqual({ ok: true, value: file })
  })

  it.each([
    ['1', 1],
    ['99', 99],
  ])('test_AC_2_a_limit_of_%s_is_accepted', (_case, cardLimit) => {
    const result = parseFile(withFileChange('boards.0.columns.0.cardLimit', cardLimit))

    expect(result.ok && result.value.boards[0]?.columns[0]?.cardLimit).toBe(cardLimit)
  })
})
