import { describe, expect, it } from 'vitest'
import { NOT_LANES_EXPORT_MESSAGE } from './backup-copy'
import { REAL_LANES_EXPORT_RULES } from './lanes-export-rules.fixture'
import { parseLanesExport } from './parse-lanes-export'
import { toLanesExportText, withFileChange } from './two-board-lanes-export.fixture'

// Every file below breaks exactly one rule; the checker must refuse the whole file with one
// error, never throw, and point context.path at the problem (for debugging only).
const RAW_TEXT = '__raw_text__'
const BOARD_1_CARD_1 = 'boards.0.columns.0.cards.0'
const BOARD_2_CARD_1 = 'boards.1.columns.0.cards.0'
const urgentTwice = [
  { name: 'design', colour: 'purple' },
  { name: 'Urgent', colour: 'red' },
  { name: 'urgent', colour: 'blue' },
]
// Board 2 with its labels key removed and its only card naming no label, so the missing key
// is the one problem (not an unknown label name).
const boardWithoutLabelsKey = toLanesExportText(
  withFileChange('boards.1.labels', undefined, withFileChange(`${BOARD_2_CARD_1}.labelNames`, [])),
)

const REFUSED_FILES: [string, string, unknown][] = [
  ['text that is not JSON', RAW_TEXT, 'hello'],
  ['an empty file', RAW_TEXT, ''],
  ['null at the top', RAW_TEXT, 'null'],
  ['an array at the top', RAW_TEXT, '[]'],
  ['a number at the top', RAW_TEXT, '42'],
  ['no format', 'format', undefined],
  ['another format', 'format', 'trello-export'],
  ['version 2', 'version', 2],
  ['version as text', 'version', '1'],
  ['no boards list', 'boards', undefined],
  ['boards as an object', 'boards', {}],
  ['a blank board name', 'boards.0.name', '   '],
  ['a 61-character board name', 'boards.0.name', 'b'.repeat(61)],
  ['labels as text', 'boards.0.labels', 'Urgent'],
  ['an unknown label colour', 'boards.0.labels.0.colour', 'pink'],
  ['a blank label name', 'boards.0.labels.0.name', ' '],
  ['a 31-character label name', 'boards.0.labels.0.name', 'l'.repeat(31)],
  ['two labels named alike on one board', 'boards.0.labels', urgentTwice],
  ['a 61-character column name', 'boards.0.columns.1.name', 'c'.repeat(61)],
  ['a blank column name', 'boards.0.columns.1.name', '  '],
  ['a limit of 0', 'boards.0.columns.0.cardLimit', 0],
  ['a limit of 1.5', 'boards.0.columns.0.cardLimit', 1.5],
  ['a limit of 100', 'boards.0.columns.0.cardLimit', 100],
  ['a limit as text', 'boards.0.columns.0.cardLimit', '3'],
  ['no cards list', 'boards.0.columns.1.cards', undefined],
  ['a board with no labels key', RAW_TEXT, boardWithoutLabelsKey],
  ['a board with no columns key', 'boards.1.columns', undefined],
  ['a card with no description key', `${BOARD_1_CARD_1}.description`, undefined],
  ['a card with no due date key', `${BOARD_2_CARD_1}.dueDate`, undefined],
  ['a card with no label names key', `${BOARD_1_CARD_1}.labelNames`, undefined],
  ['a card with no checklist items key', `${BOARD_1_CARD_1}.checklistItems`, undefined],
  ['a blank card title on board 2', `${BOARD_2_CARD_1}.title`, '   '],
  ['a 200-character card title on board 2', `${BOARD_2_CARD_1}.title`, 't'.repeat(200)],
  ['a description that is a number', `${BOARD_1_CARD_1}.description`, 42],
  ['an impossible due date', `${BOARD_2_CARD_1}.dueDate`, '2026-13-40'],
  ['an empty due date', `${BOARD_2_CARD_1}.dueDate`, ''],
  ['a due date as a number', `${BOARD_2_CARD_1}.dueDate`, 20260320],
  ['a board-2 card naming a board-1 label', `${BOARD_2_CARD_1}.labelNames`, ['Urgent']],
  ['a card naming urgent for Urgent', `${BOARD_1_CARD_1}.labelNames`, ['urgent']],
  ['label names as text', `${BOARD_1_CARD_1}.labelNames`, 'Urgent'],
  ['checklist items as text', `${BOARD_1_CARD_1}.checklistItems`, 'Draft'],
  ['a blank checklist item', `${BOARD_1_CARD_1}.checklistItems.0.text`, ''],
  ['a 201-character item', `${BOARD_1_CARD_1}.checklistItems.0.text`, 'x'.repeat(201)],
  ['done as text', `${BOARD_1_CARD_1}.checklistItems.0.done`, 'yes'],
]

describe('parseLanesExport refusals', () => {
  it('test_AC_3_message_matches_the_screen_copy', () => {
    expect(NOT_LANES_EXPORT_MESSAGE).toBe('This file is not a Lanes export')
  })

  it.each(REFUSED_FILES)('test_AC_3_refuses_%s', (_case, path, value) => {
    const text = path === RAW_TEXT ? String(value) : toLanesExportText(withFileChange(path, value))

    expect(parseLanesExport(text, REAL_LANES_EXPORT_RULES)).toEqual({
      ok: false,
      error: {
        errorCode: 'NOT_LANES_EXPORT',
        message: 'This file is not a Lanes export',
        context: expect.objectContaining({ path: expect.any(String) }),
      },
    })
  })
})
