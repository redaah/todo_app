import type { LanesDatabase } from './lanes-database'
import type { Card, Column } from './lanes-rows'

/** One board's columns and cards, each sorted by position. */
export interface BoardColumnsRows {
  columns: Column[]
  cards: Card[]
}

/** Reads a board's columns and cards together, so a live query never shows them a frame apart. */
export async function readBoardColumnsAndCards(
  database: LanesDatabase,
  boardId: string,
): Promise<BoardColumnsRows> {
  const columns = await database.columns.where('boardId').equals(boardId).sortBy('position')
  const cards = await database.cards.where('boardId').equals(boardId).sortBy('position')
  return { columns, cards }
}
