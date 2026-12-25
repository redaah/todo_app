import type { LanesDatabase } from './lanes-database'
import type { BoardContentRows } from './lanes-rows'
import { clearOpenBoardId, saveOpenBoardId } from './open-board-settings'

/**
 * Swaps every board for `contents` in one read-write transaction over all six tables: clears
 * the five content tables, then adds boards, labels, columns, cards and checklist items (last).
 * The first new board becomes the open board; with none, the open board is forgotten. The
 * `sampleBoardSeeded` marker is kept. Pre: `contents` keeps the row invariants (lanes-rows.ts).
 * Post on reject: every table is as before (Dexie rolls back) and the error is rethrown.
 */
export async function replaceAllBoards(
  database: LanesDatabase,
  contents: readonly BoardContentRows[],
): Promise<void> {
  const tables = [
    database.boards,
    database.columns,
    database.cards,
    database.labels,
    database.checklistItems,
    database.settings,
  ]
  await database.transaction('rw', tables, async () => {
    await Promise.all([
      database.boards.clear(),
      database.columns.clear(),
      database.cards.clear(),
      database.labels.clear(),
      database.checklistItems.clear(),
    ])
    await database.boards.bulkAdd(contents.map((content) => content.board))
    await database.labels.bulkAdd(contents.flatMap((content) => content.labels))
    await database.columns.bulkAdd(contents.flatMap((content) => content.columns))
    await database.cards.bulkAdd(contents.flatMap((content) => content.cards))
    await database.checklistItems.bulkAdd(contents.flatMap((content) => content.checklistItems))
    const firstBoard = contents[0]?.board
    if (firstBoard === undefined) await clearOpenBoardId(database)
    else await saveOpenBoardId(database, firstBoard.id)
  })
}
