import type { Card } from '../../services/database'
import type { LocalDate } from '../../services/local-dates'

/**
 * Pure overdue rule: the card has a due date before `today` and is not in the board's last
 * column. Due today is not overdue; a one-column board (its only column is the last) and a
 * board with no columns (`lastColumnId` null) never have an overdue card.
 * Pre: dates are 'YYYY-MM-DD', which sort like the days they name, so a string compare works
 * in every timezone (no `Date` inside).
 */
export function isCardOverdue(
  card: Pick<Card, 'dueDate' | 'columnId'>,
  lastColumnId: string | null,
  today: LocalDate,
): boolean {
  if (card.dueDate === null || lastColumnId === null) return false
  return card.dueDate < today && card.columnId !== lastColumnId
}
