import type { Card } from '../../services/database'

/** Card ids per column id, each list in position order. Never changed in place. */
export type CardIdsByColumn = ReadonlyMap<string, readonly string[]>

/** Where a card sits: its column and its 0-based index in that column. */
export interface CardPlace {
  columnId: string
  index: number
}

/** Groups cards into id lists per column, sorted by position. */
export function groupCardIdsByColumn(cards: Card[]): CardIdsByColumn {
  const sortedCards = [...cards].sort((a, b) => a.position - b.position)
  const order = new Map<string, string[]>()
  for (const card of sortedCards) {
    const idsInColumn = order.get(card.columnId) ?? []
    idsInColumn.push(card.id)
    order.set(card.columnId, idsInColumn)
  }
  return order
}

/** The place of a card in the order, or null when the card is not in it. */
export function findCardPlace(order: CardIdsByColumn, cardId: string): CardPlace | null {
  for (const [columnId, idsInColumn] of order) {
    const index = idsInColumn.indexOf(cardId)
    if (index !== -1) return { columnId, index }
  }
  return null
}

/**
 * A new order with the card taken out of its column and put at `target` (the index counts
 * the target column without the card). The given order is never changed.
 */
export function moveCardIdToPlace(
  order: CardIdsByColumn,
  cardId: string,
  target: CardPlace,
): CardIdsByColumn {
  const moved = new Map<string, readonly string[]>()
  for (const [columnId, idsInColumn] of order) {
    moved.set(
      columnId,
      idsInColumn.filter((id) => id !== cardId),
    )
  }
  const targetIds = [...(moved.get(target.columnId) ?? [])]
  targetIds.splice(target.index, 0, cardId)
  moved.set(target.columnId, targetIds)
  return moved
}
