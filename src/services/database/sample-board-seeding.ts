import type { LanesDatabase } from './lanes-database'
import type { BoardContentRows } from './lanes-rows'
import { saveOpenBoardId } from './open-board-settings'

const SAMPLE_BOARD_SEEDED_KEY = 'sampleBoardSeeded'

/**
 * One transaction: when the seeded marker is already saved, does nothing and returns false.
 * Otherwise writes the marker, every row of `rows`, and makes `rows.board` the open board,
 * then returns true. The marker is never deleted, so the sample never comes back.
 */
export async function seedSampleBoardOnce(
  database: LanesDatabase,
  rows: BoardContentRows,
): Promise<boolean> {
  const tables = [
    database.boards,
    database.columns,
    database.cards,
    database.labels,
    database.checklistItems,
    database.settings,
  ]
  return database.transaction('rw', tables, async () => {
    if ((await database.settings.get(SAMPLE_BOARD_SEEDED_KEY)) !== undefined) return false
    await database.settings.put({ key: 'sampleBoardSeeded', value: true })
    await database.boards.add(rows.board)
    await database.columns.bulkAdd(rows.columns)
    await database.labels.bulkAdd(rows.labels)
    await database.cards.bulkAdd(rows.cards)
    await database.checklistItems.bulkAdd(rows.checklistItems)
    await saveOpenBoardId(database, rows.board.id)
    return true
  })
}
