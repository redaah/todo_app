import type { LanesDatabase } from './lanes-database'
import type { Card } from './lanes-rows'
import { renumberRowPositions } from './row-positions'
import { createRowId } from './row-ids'

const MAX_CARD_TITLE_LENGTH = 120

function assertValidCardTitle(title: string): void {
  const titleLength = Array.from(title).length
  if (title !== title.trim() || titleLength < 1 || titleLength > MAX_CARD_TITLE_LENGTH) {
    throw new Error('Card title must be trimmed and 1–120 characters')
  }
}

async function readColumnCardsInOrder(database: LanesDatabase, columnId: string): Promise<Card[]> {
  return database.cards.where('columnId').equals(columnId).sortBy('position')
}

/**
 * Pre (checked, throws): `title` passed validateCardTitle (trimmed, 1–120 characters).
 * Post: the card is saved last in the column, on the column's board, with an empty
 * description, no due date and no labels. Rejects with 'Column not found'.
 */
export async function addCardToColumn(
  database: LanesDatabase,
  columnId: string,
  title: string,
): Promise<Card> {
  assertValidCardTitle(title)
  return database.transaction('rw', database.columns, database.cards, async () => {
    const column = await database.columns.get(columnId)
    if (column === undefined) throw new Error('Column not found')
    const position = await database.cards.where('columnId').equals(columnId).count()
    const card: Card = {
      id: createRowId(),
      boardId: column.boardId,
      columnId,
      title,
      description: '',
      dueDate: null,
      labelIds: [],
      position,
    }
    await database.cards.add(card)
    return card
  })
}

/**
 * One rw transaction: moves the card to `targetPosition` in `targetColumnId` (0..n, where n
 * counts the target's other cards) and renumbers the source and target columns 0..n-1.
 * The card limit is never read: it is a warning only. Rejects, changing nothing, with
 * 'Card not found', 'Column not found', 'Card and column are on different boards', or a
 * RangeError for a position outside the column.
 */
export async function moveCardToPosition(
  database: LanesDatabase,
  cardId: string,
  targetColumnId: string,
  targetPosition: number,
): Promise<void> {
  await database.transaction('rw', database.columns, database.cards, async () => {
    const card = await database.cards.get(cardId)
    if (card === undefined) throw new Error('Card not found')
    const targetColumn = await database.columns.get(targetColumnId)
    if (targetColumn === undefined) throw new Error('Column not found')
    if (targetColumn.boardId !== card.boardId) {
      throw new Error('Card and column are on different boards')
    }
    const targetOthers = (await readColumnCardsInOrder(database, targetColumnId)).filter(
      (sibling) => sibling.id !== cardId,
    )
    const isInColumn =
      Number.isInteger(targetPosition) &&
      targetPosition >= 0 &&
      targetPosition <= targetOthers.length
    if (!isInColumn) throw new RangeError(`Position ${targetPosition} is outside the column`)

    targetOthers.splice(targetPosition, 0, { ...card, columnId: targetColumnId })
    const changedCards = renumberRowPositions(targetOthers)
    const movedIndex = changedCards.findIndex((changed) => changed.id === cardId)
    if (movedIndex === -1 && card.columnId !== targetColumnId) {
      changedCards.push({ ...card, columnId: targetColumnId, position: targetPosition })
    }
    if (card.columnId !== targetColumnId) {
      const sourceLeft = (await readColumnCardsInOrder(database, card.columnId)).filter(
        (sibling) => sibling.id !== cardId,
      )
      changedCards.push(...renumberRowPositions(sourceLeft))
    }
    await database.cards.bulkPut(changedCards)
  })
}
