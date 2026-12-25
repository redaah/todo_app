import type { LanesDatabase } from './lanes-database'

const OPEN_BOARD_ID_KEY = 'openBoardId'

/** The id of the board the user last opened, or null when none is saved. */
export async function readOpenBoardId(database: LanesDatabase): Promise<string | null> {
  const setting = await database.settings.get(OPEN_BOARD_ID_KEY)
  return setting?.key === 'openBoardId' ? setting.value : null
}

/** Remembers the open board. Joins the caller's transaction when called inside one. */
export async function saveOpenBoardId(database: LanesDatabase, boardId: string): Promise<void> {
  await database.settings.put({ key: 'openBoardId', value: boardId })
}

/** Forgets the open board (after the last board is deleted). Joins the caller's transaction. */
export async function clearOpenBoardId(database: LanesDatabase): Promise<void> {
  await database.settings.delete(OPEN_BOARD_ID_KEY)
}
