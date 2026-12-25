import type { LanesDatabase } from './lanes-database'
import type { ChecklistItem } from './lanes-rows'

/** How many of a card's checklist items are ticked, out of how many. */
export interface ChecklistProgress {
  done: number
  total: number
}

/** Ticked and total counts of one card's items. */
export function summarizeChecklistProgress(items: readonly ChecklistItem[]): ChecklistProgress {
  return { done: items.filter((item) => item.done).length, total: items.length }
}

/**
 * Checklist items of every card on one board, keyed by card id, each list in position order,
 * in one read (for a live query). Cards with no items are left out.
 */
export async function readBoardChecklistItems(
  database: LanesDatabase,
  boardId: string,
): Promise<Map<string, ChecklistItem[]>> {
  const cardIds = await database.cards.where('boardId').equals(boardId).primaryKeys()
  const items = await database.checklistItems.where('cardId').anyOf(cardIds).toArray()
  const itemsByCardId = new Map<string, ChecklistItem[]>()
  for (const item of items.sort((left, right) => left.position - right.position)) {
    itemsByCardId.set(item.cardId, [...(itemsByCardId.get(item.cardId) ?? []), item])
  }
  return itemsByCardId
}

/**
 * Checklist progress of every card on one board, keyed by card id, in one read.
 * Cards with no items are left out; cards of other boards never appear.
 */
export async function readBoardChecklistProgress(
  database: LanesDatabase,
  boardId: string,
): Promise<Map<string, ChecklistProgress>> {
  const itemsByCardId = await readBoardChecklistItems(database, boardId)
  return new Map(
    [...itemsByCardId].map(([cardId, items]) => [cardId, summarizeChecklistProgress(items)]),
  )
}
