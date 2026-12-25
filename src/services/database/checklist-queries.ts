import type { LanesDatabase } from './lanes-database'
import type { ChecklistItem } from './lanes-rows'
import { createRowId } from './row-ids'
import { renumberRowPositions } from './row-positions'

/** Same rule and copy as components/checklists (services never import components). */
const MAX_CHECKLIST_ITEM_LENGTH = 200
const CHECKLIST_ITEM_LENGTH_MESSAGE = 'Item must be 1–200 characters'

/** One card's checklist items, in position order. */
export async function readCardChecklistItems(
  database: LanesDatabase,
  cardId: string,
): Promise<ChecklistItem[]> {
  return database.checklistItems.where('cardId').equals(cardId).sortBy('position')
}

/**
 * Pre (checked again here): `text` is trimmed and 1–200 characters. One rw transaction adds
 * the item last on the card (position = item count), not done. Rejects, storing nothing,
 * with 'Item must be 1–200 characters' or 'Card not found'.
 */
export async function addChecklistItem(
  database: LanesDatabase,
  cardId: string,
  text: string,
): Promise<ChecklistItem> {
  const textLength = text.length
  if (text.trim() !== text || textLength < 1 || textLength > MAX_CHECKLIST_ITEM_LENGTH) {
    throw new Error(CHECKLIST_ITEM_LENGTH_MESSAGE)
  }
  return database.transaction('rw', database.cards, database.checklistItems, async () => {
    if ((await database.cards.get(cardId)) === undefined) throw new Error('Card not found')
    const position = await database.checklistItems.where('cardId').equals(cardId).count()
    const item: ChecklistItem = { id: createRowId(), cardId, text, done: false, position }
    await database.checklistItems.add(item)
    return item
  })
}

/** Ticks or unticks one item. Rejects with 'Checklist item not found'. */
export async function setChecklistItemDone(
  database: LanesDatabase,
  itemId: string,
  done: boolean,
): Promise<void> {
  const updatedCount = await database.checklistItems.update(itemId, { done })
  if (updatedCount === 0 && (await database.checklistItems.get(itemId)) === undefined) {
    throw new Error('Checklist item not found')
  }
}

/**
 * One rw transaction deletes the item, then renumbers the card's other items 0..n-1.
 * Rejects, changing nothing, with 'Checklist item not found'.
 */
export async function deleteChecklistItem(database: LanesDatabase, itemId: string): Promise<void> {
  await database.transaction('rw', database.checklistItems, async () => {
    const item = await database.checklistItems.get(itemId)
    if (item === undefined) throw new Error('Checklist item not found')
    await database.checklistItems.delete(itemId)
    const otherItems = await readCardChecklistItems(database, item.cardId)
    await database.checklistItems.bulkPut(renumberRowPositions(otherItems))
  })
}
