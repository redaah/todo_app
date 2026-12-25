import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { countBoards, openLanesDatabase, readAllBoardRows, type LanesDatabase } from './index'

// readAllBoardRows hands the export builder every content row (settings are not part of it);
// countBoards feeds the replace dialog's "Replace your {n} boards" count.
let databaseName = ''
let database: LanesDatabase

const BOARDS = [
  { id: 'b-1', name: 'Launch plan', position: 0 },
  { id: 'b-2', name: 'Team offsite', position: 1 },
]
const COLUMN = { id: 'c-1', boardId: 'b-1', name: 'To do', cardLimit: 3, position: 0 }
const LABEL = { id: 'l-1', boardId: 'b-1', name: 'Urgent', colour: 'red' }
const CARD = {
  ...{ id: 'k-1', boardId: 'b-1', columnId: 'c-1', title: 'Write press release' },
  ...{ description: 'Draft by Friday.', dueDate: '2026-03-12', labelIds: ['l-1'], position: 0 },
}
const ITEM = { id: 'i-1', cardId: 'k-1', text: 'Draft', done: true, position: 0 }

describe('reading every board', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_1_reads_every_row_of_the_five_content_tables', async () => {
    await database.table('boards').bulkPut(BOARDS)
    await database.table('columns').put(COLUMN)
    await database.table('labels').put(LABEL)
    await database.table('cards').put(CARD)
    await database.table('checklistItems').put(ITEM)
    await database.table('settings').put({ key: 'openBoardId', value: 'b-1' })

    const rows = await readAllBoardRows(database)

    expect(rows).toEqual({
      boards: expect.arrayContaining(BOARDS),
      columns: [COLUMN],
      cards: [CARD],
      labels: [LABEL],
      checklistItems: [ITEM],
    })
    expect(rows.boards).toHaveLength(2)
  })

  it('test_AC_4_counts_saved_boards', async () => {
    expect(await countBoards(database)).toBe(0)

    await database.table('boards').bulkPut(BOARDS)

    expect(await countBoards(database)).toBe(2)
  })
})
