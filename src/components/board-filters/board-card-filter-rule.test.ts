import { describe, expect, it } from 'vitest'
import type { Card } from '../../services/database'
import { isCardOverdue } from '../due-dates/card-overdue-rule'
import {
  EMPTY_BOARD_CARD_FILTER,
  filterBoardCards,
  isBoardCardFilterActive,
  matchesBoardCardFilter,
  type BoardCardFilter,
  type BoardCardFilterContext,
} from './board-card-filter-rule'

// Columns 'todo', 'doing', 'done' (last). Today is Wednesday '2026-03-11'; its week ends Sunday
// '2026-03-15'. The overdue rule is F9's isCardOverdue (tests may import it; the rule may not).
const LAST_COLUMN_ID = 'done'

function card(
  id: string,
  title: string,
  columnId: string,
  dueDate: string | null,
  labelIds: string[],
  description = '',
): Card {
  return { id, boardId: 'board-1', columnId, title, description, dueDate, labelIds, position: 0 }
}

const CARDS: Card[] = [
  card('c1', 'Press kit', 'todo', '2026-03-10', ['urgent']),
  card('c2', 'Blog post', 'doing', '2026-03-11', ['docs'], 'Call the PRESS team'),
  card('c3', 'Fix [beta] banner', 'todo', '2026-03-15', []),
  card('c4', 'Plan offsite', 'doing', '2026-03-16', ['urgent']),
  card('c5', 'Old release', 'done', '2026-03-09', ['urgent']),
  card('c6', 'Undated task', 'todo', null, ['docs']),
  card('c7', 'Urgent sync', 'doing', '2026-03-12', ['urgent']),
]

function contextFor(today: string): BoardCardFilterContext {
  return { today, isCardOverdue: (each) => isCardOverdue(each, LAST_COLUMN_ID, today) }
}

function filterIds(filter: Partial<BoardCardFilter>, today = '2026-03-11'): string[] {
  const fullFilter = { ...EMPTY_BOARD_CARD_FILTER, ...filter }
  return filterBoardCards(CARDS, fullFilter, contextFor(today)).map(({ id }) => id)
}

describe('filterBoardCards: text', () => {
  it('test_AC_1_text_matches_title_or_description_ignoring_case_and_surrounding_spaces', () => {
    expect(filterIds({ searchText: '  pReSs  ' })).toEqual(['c1', 'c2'])
  })

  it('test_AC_1_spaces_only_or_empty_text_is_no_text_filter', () => {
    expect(filterIds({ searchText: '   ' })).toEqual(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'])
    expect(filterIds({})).toEqual(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'])
  })

  it('test_AC_1_bracket_and_other_regex_characters_match_literally', () => {
    expect(filterIds({ searchText: '[' })).toEqual(['c3'])
    expect(filterIds({ searchText: '[beta]' })).toEqual(['c3'])
    expect(filterIds({ searchText: '.*' })).toEqual([])
  })
})

describe('filterBoardCards: label and due state', () => {
  it('test_AC_1_one_label_keeps_only_cards_with_it', () => {
    expect(filterIds({ labelId: 'urgent' })).toEqual(['c1', 'c4', 'c5', 'c7'])
    expect(filterIds({ labelId: 'missing' })).toEqual([])
  })

  it('test_AC_1_overdue_uses_the_overdue_rule_and_drops_a_past_due_card_in_the_last_column', () => {
    expect(filterIds({ dueState: 'overdue' })).toEqual(['c1'])
  })

  it('test_AC_1_due_this_week_keeps_today_to_sunday_and_drops_monday_and_past_dates', () => {
    expect(filterIds({ dueState: 'due-this-week' })).toEqual(['c2', 'c3', 'c7'])
  })

  it('test_AC_1_due_this_week_on_sunday_2026_03_15_keeps_only_that_day', () => {
    expect(filterIds({ dueState: 'due-this-week' }, '2026-03-15')).toEqual(['c3'])
  })

  it('test_AC_1_no_date_keeps_only_cards_without_a_due_date', () => {
    expect(filterIds({ dueState: 'no-date' })).toEqual(['c6'])
  })
})

describe('filterBoardCards: combined, order and purity', () => {
  it('test_AC_1_text_label_and_due_state_must_all_match', () => {
    expect(filterIds({ labelId: 'urgent', dueState: 'due-this-week' })).toEqual(['c7'])
    expect(filterIds({ searchText: 'sync', labelId: 'urgent', dueState: 'due-this-week' })).toEqual(
      ['c7'],
    )
    expect(
      filterIds({ searchText: 'press', labelId: 'urgent', dueState: 'due-this-week' }),
    ).toEqual([])
    expect(filterIds({ searchText: 'press', labelId: 'docs' })).toEqual(['c2'])
  })

  it('test_AC_1_keeps_input_order_returns_the_input_cards_and_leaves_a_frozen_input_unchanged', () => {
    const reversed = [...CARDS]
      .reverse()
      .map((each) => Object.freeze({ ...each, labelIds: Object.freeze([...each.labelIds]) }))
    const frozenCards = Object.freeze(reversed) as readonly Card[]
    const before = structuredClone(frozenCards)
    const filter = { ...EMPTY_BOARD_CARD_FILTER, labelId: 'urgent' }

    const result = filterBoardCards(frozenCards, filter, contextFor('2026-03-11'))

    expect(result.map(({ id }) => id)).toEqual(['c7', 'c5', 'c4', 'c1'])
    expect(result[0]).toBe(frozenCards[0])
    expect(frozenCards).toEqual(before)
  })

  it('test_AC_1_matchesBoardCardFilter_agrees_with_filterBoardCards_for_one_card', () => {
    const filter = {
      ...EMPTY_BOARD_CARD_FILTER,
      labelId: 'urgent',
      dueState: 'due-this-week' as const,
    }
    expect(matchesBoardCardFilter(CARDS[6], filter, contextFor('2026-03-11'))).toBe(true)
    expect(matchesBoardCardFilter(CARDS[0], filter, contextFor('2026-03-11'))).toBe(false)
  })

  it('test_AC_1_a_filter_is_active_only_with_trimmed_text_a_label_or_a_due_state', () => {
    expect(isBoardCardFilterActive(EMPTY_BOARD_CARD_FILTER)).toBe(false)
    expect(isBoardCardFilterActive({ ...EMPTY_BOARD_CARD_FILTER, searchText: '   ' })).toBe(false)
    expect(isBoardCardFilterActive({ ...EMPTY_BOARD_CARD_FILTER, searchText: ' a ' })).toBe(true)
    expect(isBoardCardFilterActive({ ...EMPTY_BOARD_CARD_FILTER, labelId: 'docs' })).toBe(true)
    expect(isBoardCardFilterActive({ ...EMPTY_BOARD_CARD_FILTER, dueState: 'no-date' })).toBe(true)
    expect(EMPTY_BOARD_CARD_FILTER).toEqual({ searchText: '', labelId: null, dueState: null })
  })
})
