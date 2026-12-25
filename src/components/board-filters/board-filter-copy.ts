import type { CardDueState } from './board-card-filter-rule'

// Words of the board filter (screen spec F5, "Copy (verbatim)").
export const FILTER_REGION_NAME = 'Filter cards'
export const SEARCH_CARDS_LABEL = 'Search cards'
export const LABEL_SELECT_NAME = 'Label'
export const ALL_LABELS_OPTION = 'All labels'
export const DUE_SELECT_NAME = 'Due'
export const ANY_DUE_DATE_OPTION = 'Any due date'
export const CLEAR_FILTERS_BUTTON = 'Clear filters'
export const NO_CARDS_MATCH_TEXT = 'No cards match'
export const NO_CARDS_MATCH_HELP = 'Try other words, another label or another due date.'
export const CLEAR_FILTERS_TO_MOVE_HINT = 'Clear filters to move cards'
export const FILTERS_CLEARED_ANNOUNCEMENT = 'Filters cleared.'

export const CARD_DUE_STATE_NAMES: Record<CardDueState, string> = {
  overdue: 'Overdue',
  'due-this-week': 'Due this week',
  'no-date': 'No date',
}

/** "X of Y cards", always "cards". */
export function formatMatchingCardCount(shown: number, total: number): string {
  return `${shown} of ${total} cards`
}

/** The screen-reader line; never repeats the visible count text. */
export function formatFilterResultsAnnouncement(shown: number, total: number): string {
  return `Filter results: ${shown} of ${total}.`
}
