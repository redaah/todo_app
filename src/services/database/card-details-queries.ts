import { isLocalDate } from '../local-dates'
import type { LanesDatabase } from './lanes-database'
import type { Card } from './lanes-rows'

/** What the card editor saves in one go. */
export type CardDetailsChanges = Pick<Card, 'title' | 'description' | 'labelIds' | 'dueDate'>

/** A card plus its column's name, for the editor's "In column {name}" line. */
export interface CardEditorContext {
  card: Card
  columnName: string
}

/** The card with its column name, or null when the card (or its column) is gone. */
export async function readCardEditorContext(
  database: LanesDatabase,
  cardId: string,
): Promise<CardEditorContext | null> {
  return database.transaction('r', database.cards, database.columns, async () => {
    const card = await database.cards.get(cardId)
    if (card === undefined) return null
    const column = await database.columns.get(card.columnId)
    return column === undefined ? null : { card, columnName: column.name }
  })
}

/**
 * Pre: `changes.title` passed validateCardTitle (trimmed, 1–120 characters).
 * One rw transaction: saves title, description (exactly as typed), due date and labels
 * (each once, in the given order). Rejects, changing nothing, with 'Invalid due date' (not
 * null and not a real 'YYYY-MM-DD' day), 'Card not found' or "Label is not on this card's
 * board" (a missing label or one from another board).
 */
export async function updateCardDetails(
  database: LanesDatabase,
  cardId: string,
  changes: CardDetailsChanges,
): Promise<void> {
  if (changes.dueDate !== null && !isLocalDate(changes.dueDate)) {
    throw new Error('Invalid due date')
  }
  await database.transaction('rw', database.cards, database.labels, async () => {
    const card = await database.cards.get(cardId)
    if (card === undefined) throw new Error('Card not found')
    const labelIds = [...new Set(changes.labelIds)]
    const labels = await database.labels.bulkGet(labelIds)
    if (labels.some((label) => label === undefined || label.boardId !== card.boardId)) {
      throw new Error("Label is not on this card's board")
    }
    await database.cards.update(cardId, {
      title: changes.title,
      description: changes.description,
      dueDate: changes.dueDate,
      labelIds,
    })
  })
}
