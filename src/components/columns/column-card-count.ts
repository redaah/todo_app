import type { Card, Column } from '../../services/database'

export interface ColumnCardCount {
  /** Exactly '3' with no limit, '3 / 5' with one. */
  text: string
  /** True only when the cards are more than the limit ('5 / 5' is not over). */
  isOverLimit: boolean
}

/** The header count of a column. */
export function formatColumnCardCount(
  cardCount: number,
  cardLimit: number | null,
): ColumnCardCount {
  if (cardLimit === null) return { text: String(cardCount), isOverLimit: false }
  return { text: `${cardCount} / ${cardLimit}`, isOverLimit: cardCount > cardLimit }
}

/** The delete dialog title: 'Delete column "Doing" and its 2 cards?' ('1 card' for one). */
export function describeColumnDeletion(columnName: string, cardCount: number): string {
  const cardWord = cardCount === 1 ? 'card' : 'cards'
  return `Delete column "${columnName}" and its ${cardCount} ${cardWord}?`
}

/** Every column id mapped to its cards, keeping the cards' order. Columns with no cards get []. */
export function groupCardsByColumn(columns: Column[], cards: Card[]): Map<string, Card[]> {
  const cardsByColumn = new Map<string, Card[]>(columns.map((column) => [column.id, []]))
  for (const card of cards) cardsByColumn.get(card.columnId)?.push(card)
  return cardsByColumn
}
