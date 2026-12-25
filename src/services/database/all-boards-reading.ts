import type { LanesDatabase } from './lanes-database'
import type { Board, Card, ChecklistItem, Column, Label } from './lanes-rows'

/** Every row of the five content tables (settings are not part of it). */
export interface AllBoardRows {
  boards: Board[]
  columns: Column[]
  cards: Card[]
  labels: Label[]
  checklistItems: ChecklistItem[]
}

/** Reads every content row in one read transaction, so the rows agree with each other. */
export async function readAllBoardRows(database: LanesDatabase): Promise<AllBoardRows> {
  const tables = [
    database.boards,
    database.columns,
    database.cards,
    database.labels,
    database.checklistItems,
  ]
  return database.transaction('r', tables, async () => ({
    boards: await database.boards.toArray(),
    columns: await database.columns.toArray(),
    cards: await database.cards.toArray(),
    labels: await database.labels.toArray(),
    checklistItems: await database.checklistItems.toArray(),
  }))
}

/** How many boards are saved (the replace dialog's "Replace your {n} boards"). */
export async function countBoards(database: LanesDatabase): Promise<number> {
  return database.boards.count()
}
