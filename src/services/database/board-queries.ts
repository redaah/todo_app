import type { LanesDatabase } from './lanes-database'
import type { Board } from './lanes-rows'
import { clearOpenBoardId, saveOpenBoardId } from './open-board-settings'
import { createRowId } from './row-ids'

/** Every board, sorted by position (creation order). */
export async function listBoards(database: LanesDatabase): Promise<Board[]> {
  return database.boards.orderBy('position').toArray()
}

/**
 * Pre: `name` passed validateBoardName (trimmed, 1–60 characters).
 * Post: the board is saved at position = board count and is the open board (same transaction).
 */
export async function createBoard(database: LanesDatabase, name: string): Promise<Board> {
  return database.transaction('rw', database.boards, database.settings, async () => {
    const board: Board = { id: createRowId(), name, position: await database.boards.count() }
    await database.boards.add(board)
    await saveOpenBoardId(database, board.id)
    return board
  })
}

/** Pre: `name` passed validateBoardName. Rejects with 'Board not found' when the board is gone. */
export async function renameBoard(
  database: LanesDatabase,
  boardId: string,
  name: string,
): Promise<void> {
  await database.transaction('rw', database.boards, async () => {
    const board = await database.boards.get(boardId)
    if (board === undefined) throw new Error('Board not found')
    await database.boards.put({ ...board, name })
  })
}

/**
 * One transaction: deletes the board's checklist items, cards, columns, labels and the board,
 * renumbers the boards left from 0, and opens the first board left (or forgets the open board).
 * Returns the new open board id, or null when no board is left.
 */
export async function deleteBoardWithContents(
  database: LanesDatabase,
  boardId: string,
): Promise<string | null> {
  const tables = [
    database.boards,
    database.columns,
    database.cards,
    database.labels,
    database.checklistItems,
    database.settings,
  ]
  return database.transaction('rw', tables, async () => {
    const cardIds = await database.cards.where('boardId').equals(boardId).primaryKeys()
    await database.checklistItems.where('cardId').anyOf(cardIds).delete()
    await database.cards.bulkDelete(cardIds)
    await database.columns.where('boardId').equals(boardId).delete()
    await database.labels.where('boardId').equals(boardId).delete()
    await database.boards.delete(boardId)

    const boardsLeft = await database.boards.orderBy('position').toArray()
    await database.boards.bulkPut(boardsLeft.map((board, position) => ({ ...board, position })))
    const nextOpenBoard = boardsLeft[0]
    if (nextOpenBoard === undefined) {
      await clearOpenBoardId(database)
      return null
    }
    await saveOpenBoardId(database, nextOpenBoard.id)
    return nextOpenBoard.id
  })
}
