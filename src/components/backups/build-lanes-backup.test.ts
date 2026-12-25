import { describe, expect, it } from 'vitest'
import type { AllBoardRows, Card, ChecklistItem } from '../../services/database'
import { buildLanesBackup } from './build-lanes-backup'
import { TWO_BOARD_LANES_EXPORT } from './two-board-lanes-export.fixture'

// Saved rows for the two boards of TWO_BOARD_LANES_EXPORT, every list shuffled so only
// `position` (and label name, ignoring case) can give the display order. Board, column, card
// and checklist item names sort opposite to their positions, so sorting by name fails.
function card(id: string, fields: Partial<Card> & Pick<Card, 'columnId' | 'position'>): Card {
  const boardId = fields.columnId.startsWith('c-1') ? 'b-1' : 'b-2'
  const empty = { title: '', description: '', dueDate: null, labelIds: [] }
  return { id, boardId, ...empty, ...fields }
}
function item(id: string, cardId: string, text: string, done: boolean, position: number) {
  return { id, cardId, text, done, position } satisfies ChecklistItem
}

const SHUFFLED_ROWS: AllBoardRows = {
  boards: [
    { id: 'b-2', name: 'Away day', position: 1 },
    { id: 'b-1', name: 'Launch plan', position: 0 },
  ],
  columns: [
    { id: 'c-2-booked', boardId: 'b-2', name: 'Booked', cardLimit: 2, position: 1 },
    { id: 'c-1-done', boardId: 'b-1', name: 'Done', cardLimit: null, position: 1 },
    { id: 'c-2-ideas', boardId: 'b-2', name: 'Ideas', cardLimit: null, position: 0 },
    { id: 'c-1-todo', boardId: 'b-1', name: 'To do', cardLimit: 3, position: 0 },
  ],
  cards: [
    card('k-book', { columnId: 'c-1-todo', title: 'Book venue', position: 1 }),
    card('k-venue', {
      columnId: 'c-2-ideas',
      title: 'Pick a venue',
      description: 'Somewhere with a garden.',
      dueDate: '2026-03-20',
      labelIds: ['l-travel'],
      position: 0,
    }),
    card('k-press', {
      columnId: 'c-1-todo',
      title: 'Write press release',
      description: 'Draft by Friday.',
      dueDate: '2026-03-12',
      labelIds: ['l-urgent', 'l-design'],
      position: 0,
    }),
  ],
  labels: [
    { id: 'l-urgent', boardId: 'b-1', name: 'Urgent', colour: 'red' },
    { id: 'l-travel', boardId: 'b-2', name: 'Travel', colour: 'green' },
    { id: 'l-docs', boardId: 'b-1', name: 'Docs', colour: 'yellow' },
    { id: 'l-design', boardId: 'b-1', name: 'design', colour: 'purple' },
  ],
  checklistItems: [
    item('i-check', 'k-press', 'Check facts', false, 1),
    item('i-short', 'k-venue', 'Shortlist three', true, 0),
    item('i-draft', 'k-press', 'Draft', true, 0),
  ],
}

describe('buildLanesBackup', () => {
  it('test_AC_1_file_name_carries_the_local_today', () => {
    expect(buildLanesBackup(SHUFFLED_ROWS, '2026-03-10').fileName).toBe(
      'lanes-backup-2026-03-10.json',
    )
    expect(buildLanesBackup(SHUFFLED_ROWS, '2026-12-01').fileName).toBe(
      'lanes-backup-2026-12-01.json',
    )
  })

  it('test_AC_1_content_has_every_field_in_display_order_and_no_ids_or_positions', () => {
    const { file } = buildLanesBackup(SHUFFLED_ROWS, '2026-03-10')

    expect(file).toEqual(TWO_BOARD_LANES_EXPORT)
    expect(JSON.stringify(file)).not.toMatch(/"(id|position|boardId|columnId|cardId|labelIds)"/)
  })

  it('test_AC_1_labels_are_sorted_by_name_ignoring_case', () => {
    const { file } = buildLanesBackup(SHUFFLED_ROWS, '2026-03-10')

    expect(file.boards[0]?.labels.map((label) => label.name)).toEqual(['design', 'Docs', 'Urgent'])
  })

  it('test_AC_1_card_label_names_keep_the_card_label_order', () => {
    const { file } = buildLanesBackup(SHUFFLED_ROWS, '2026-03-10')

    expect(file.boards[0]?.columns[0]?.cards[0]?.labelNames).toEqual(['Urgent', 'design'])
  })

  it('test_AC_1_no_boards_gives_an_empty_board_list', () => {
    const empty = { boards: [], columns: [], cards: [], labels: [], checklistItems: [] }

    expect(buildLanesBackup(empty, '2026-03-10').file).toEqual({
      format: 'lanes-export',
      version: 1,
      boards: [],
    })
  })

  it('test_AC_1_refuses_a_card_naming_a_missing_label', () => {
    const broken = {
      ...SHUFFLED_ROWS,
      labels: SHUFFLED_ROWS.labels.filter((label) => label.id !== 'l-design'),
    }

    expect(() => buildLanesBackup(broken, '2026-03-10')).toThrow('Card label not found')
  })
})
