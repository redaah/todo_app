import type { Card } from '../../services/database'
import { readLocalWeekEnd, type LocalDate } from '../../services/local-dates'

/** One due state at a time: past due, due today through Sunday, or no due date. */
export type CardDueState = 'overdue' | 'due-this-week' | 'no-date'

/** What the user picked in the filter bar: text, one label and one due state. */
export interface BoardCardFilter {
  searchText: string
  labelId: string | null
  dueState: CardDueState | null
}

export const EMPTY_BOARD_CARD_FILTER: BoardCardFilter = Object.freeze({
  searchText: '',
  labelId: null,
  dueState: null,
})

/** What the rule needs from outside: today, and the overdue rule bound to the board. */
export interface BoardCardFilterContext {
  today: LocalDate
  isCardOverdue(card: Card): boolean
}

function normaliseSearchText(searchText: string): string {
  return searchText.trim().toLowerCase()
}

/** Active when the trimmed text is not empty, or a label or a due state is picked. */
export function isBoardCardFilterActive(filter: BoardCardFilter): boolean {
  return (
    normaliseSearchText(filter.searchText) !== '' ||
    filter.labelId !== null ||
    filter.dueState !== null
  )
}

function matchesText(card: Card, text: string): boolean {
  if (text === '') return true
  return card.title.toLowerCase().includes(text) || card.description.toLowerCase().includes(text)
}

function matchesDueState(
  card: Card,
  dueState: CardDueState | null,
  context: BoardCardFilterContext,
): boolean {
  switch (dueState) {
    case null:
      return true
    case 'overdue':
      return context.isCardOverdue(card)
    case 'no-date':
      return card.dueDate === null
    case 'due-this-week':
      return (
        card.dueDate !== null &&
        card.dueDate >= context.today &&
        card.dueDate <= readLocalWeekEnd(context.today)
      )
  }
}

/**
 * True when the card matches the text (title or description, case and surrounding spaces
 * ignored, taken literally), the label and the due state. Dates compare as 'YYYY-MM-DD' strings.
 */
export function matchesBoardCardFilter(
  card: Card,
  filter: BoardCardFilter,
  context: BoardCardFilterContext,
): boolean {
  return (
    matchesText(card, normaliseSearchText(filter.searchText)) &&
    (filter.labelId === null || card.labelIds.includes(filter.labelId)) &&
    matchesDueState(card, filter.dueState, context)
  )
}

/** Pure. Post: the matching cards, in input order, the same objects; `cards` is unchanged. */
export function filterBoardCards(
  cards: readonly Card[],
  filter: BoardCardFilter,
  context: BoardCardFilterContext,
): Card[] {
  return cards.filter((card) => matchesBoardCardFilter(card, filter, context))
}
