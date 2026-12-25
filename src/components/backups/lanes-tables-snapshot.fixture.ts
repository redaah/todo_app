import type { LanesDatabase } from '../../services/database'

// Test setup only (F6): every row of all six tables, to prove an import changed nothing,
// and saved boards that an import must replace (or leave alone).
const CONTENT_TABLES = ['boards', 'columns', 'cards', 'labels', 'checklistItems'] as const
type SnapshotRow = Record<string, unknown>

function sortByText(rows: SnapshotRow[], key: string): SnapshotRow[] {
  return [...rows].sort((left, right) => String(left[key]).localeCompare(String(right[key])))
}

/** The five content tables sorted by id, and `settings` sorted by key. */
export async function readLanesTablesSnapshot(database: LanesDatabase) {
  const snapshot: Record<string, SnapshotRow[]> = {}
  for (const table of CONTENT_TABLES) {
    snapshot[table] = sortByText(await database.table<SnapshotRow>(table).toArray(), 'id')
  }
  snapshot.settings = sortByText(await database.table<SnapshotRow>('settings').toArray(), 'key')
  return snapshot
}

/**
 * Writes one full board per name (positions in list order): a column 'Old column' with limit 5,
 * a label 'Old label', a card 'Old card {n}' carrying that label and due '2026-03-01', and a ticked
 * checklist item. Ids start with `saved-`. The first board is open and the sample-seeded marker is set.
 */
export async function seedSavedBoards(database: LanesDatabase, boardNames: string[]) {
  const rows = boardNames.map((name, index) => {
    const boardId = `saved-board-${index + 1}`
    return {
      board: { id: boardId, name, position: index },
      column: {
        id: `saved-column-${index + 1}`,
        boardId,
        name: 'Old column',
        cardLimit: 5,
        position: 0,
      },
      label: { id: `saved-label-${index + 1}`, boardId, name: 'Old label', colour: 'blue' },
      card: {
        id: `saved-card-${index + 1}`,
        boardId,
        columnId: `saved-column-${index + 1}`,
        title: `Old card ${index + 1}`,
        description: 'Kept until replaced.',
        dueDate: '2026-03-01',
        labelIds: [`saved-label-${index + 1}`],
        position: 0,
      },
      item: {
        id: `saved-item-${index + 1}`,
        cardId: `saved-card-${index + 1}`,
        text: 'Old item',
        done: true,
        position: 0,
      },
    }
  })
  await database.table('boards').bulkPut(rows.map((row) => row.board))
  await database.table('columns').bulkPut(rows.map((row) => row.column))
  await database.table('labels').bulkPut(rows.map((row) => row.label))
  await database.table('cards').bulkPut(rows.map((row) => row.card))
  await database.table('checklistItems').bulkPut(rows.map((row) => row.item))
  await database.table('settings').put({ key: 'sampleBoardSeeded', value: true })
  if (rows[0]) await database.table('settings').put({ key: 'openBoardId', value: rows[0].board.id })
}
