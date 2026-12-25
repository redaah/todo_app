import type { LanesDatabase } from './lanes-database'
import type { Column } from './lanes-rows'
import { renumberRowPositions } from './row-positions'
import { createRowId } from './row-ids'

const MAX_COLUMN_NAME_LENGTH = 60
const MIN_CARD_LIMIT = 1
const MAX_CARD_LIMIT = 99

/** Each form sends only the field it edits. */
export type ColumnSettings = Partial<{ name: string; cardLimit: number | null }>

function assertValidColumnName(name: string): void {
  const nameLength = Array.from(name).length
  if (name !== name.trim() || nameLength < 1 || nameLength > MAX_COLUMN_NAME_LENGTH) {
    throw new Error('Column name must be trimmed and 1–60 characters')
  }
}

function assertValidCardLimit(cardLimit: number | null): void {
  if (cardLimit === null) return
  if (!Number.isInteger(cardLimit) || cardLimit < MIN_CARD_LIMIT || cardLimit > MAX_CARD_LIMIT) {
    throw new Error('Card limit must be null or a whole number from 1 to 99')
  }
}

async function readBoardColumnsInOrder(database: LanesDatabase, boardId: string) {
  return database.columns.where('boardId').equals(boardId).sortBy('position')
}

/**
 * Pre (checked, throws): `name` passed validateColumnName (trimmed, 1–60 characters).
 * Post: the column is saved last on the board with no limit. Rejects with 'Board not found'.
 */
export async function addColumnToBoard(
  database: LanesDatabase,
  boardId: string,
  name: string,
): Promise<Column> {
  assertValidColumnName(name)
  return database.transaction('rw', database.boards, database.columns, async () => {
    if ((await database.boards.get(boardId)) === undefined) throw new Error('Board not found')
    const position = await database.columns.where('boardId').equals(boardId).count()
    const column: Column = { id: createRowId(), boardId, name, cardLimit: null, position }
    await database.columns.add(column)
    return column
  })
}

/**
 * Pre (checked, throws): `name` passed validateColumnName; `cardLimit` is null or 1–99.
 * Saves only the given fields. Rejects with 'Column not found' when the column is gone.
 */
export async function updateColumnSettings(
  database: LanesDatabase,
  columnId: string,
  settings: ColumnSettings,
): Promise<void> {
  if (settings.name !== undefined) assertValidColumnName(settings.name)
  if (settings.cardLimit !== undefined) assertValidCardLimit(settings.cardLimit)
  await database.transaction('rw', database.columns, async () => {
    const column = await database.columns.get(columnId)
    if (column === undefined) throw new Error('Column not found')
    await database.columns.put({ ...column, ...settings })
  })
}

/**
 * Moves the column to `targetPosition` (0..n-1 on its board) and renumbers its siblings in the
 * same transaction. Rejects with RangeError outside the board and 'Column not found'.
 */
export async function moveColumnToPosition(
  database: LanesDatabase,
  columnId: string,
  targetPosition: number,
): Promise<void> {
  await database.transaction('rw', database.columns, async () => {
    const column = await database.columns.get(columnId)
    if (column === undefined) throw new Error('Column not found')
    const siblings = await readBoardColumnsInOrder(database, column.boardId)
    const isOnBoard =
      Number.isInteger(targetPosition) && targetPosition >= 0 && targetPosition < siblings.length
    if (!isOnBoard) {
      throw new RangeError(`Position ${targetPosition} is outside the board`)
    }
    const othersInOrder = siblings.filter((sibling) => sibling.id !== columnId)
    othersInOrder.splice(targetPosition, 0, column)
    await database.columns.bulkPut(renumberRowPositions(othersInOrder))
  })
}
