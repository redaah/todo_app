import type { LanesDatabase } from './lanes-database'
import { renumberRowPositions } from './row-positions'

/**
 * One rw transaction: deletes the checklist items of the column's cards, the cards and the
 * column, then renumbers the board's other columns 0..n-1. Returns how many cards were deleted.
 * Rejects with 'Column not found' (and deletes nothing) when the column is gone.
 */
export async function deleteColumnWithCards(
  database: LanesDatabase,
  columnId: string,
): Promise<number> {
  const tables = [database.columns, database.cards, database.checklistItems]
  return database.transaction('rw', tables, async () => {
    const column = await database.columns.get(columnId)
    if (column === undefined) throw new Error('Column not found')
    const cardIds = await database.cards.where('columnId').equals(columnId).primaryKeys()
    await database.checklistItems.where('cardId').anyOf(cardIds).delete()
    await database.cards.bulkDelete(cardIds)
    await database.columns.delete(columnId)

    const columnsLeft = await database.columns
      .where('boardId')
      .equals(column.boardId)
      .sortBy('position')
    await database.columns.bulkPut(renumberRowPositions(columnsLeft))
    return cardIds.length
  })
}
