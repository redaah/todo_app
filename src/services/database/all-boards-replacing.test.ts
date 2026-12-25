import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  openLanesDatabase,
  replaceAllBoards,
  type BoardContentRows,
  type LanesDatabase,
} from './index'

// replaceAllBoards swaps every board for new ones in one transaction: all or nothing.
const TABLES = ['boards', 'columns', 'cards', 'labels', 'checklistItems', 'settings'] as const
let databaseName = ''
let database: LanesDatabase

function boardContent(id: string, name: string, position: number): BoardContentRows {
  const column = { id: `${id}-col`, boardId: id, name: 'To do', cardLimit: null, position: 0 }
  const label = { id: `${id}-label`, boardId: id, name: 'Urgent', colour: 'red' as const }
  const card = {
    ...{ id: `${id}-card`, boardId: id, columnId: column.id, title: `${name} card` },
    ...{ description: '', dueDate: null, labelIds: [label.id], position: 0 },
  }
  const item = { id: `${id}-item`, cardId: card.id, text: 'Step', done: false, position: 0 }
  return {
    board: { id, name, position },
    columns: [column],
    labels: [label],
    cards: [card],
    checklistItems: [item],
  }
}

async function readAllTables() {
  const rows: Record<string, unknown[]> = {}
  for (const table of TABLES) rows[table] = await database.table(table).toArray()
  return rows
}

describe('replaceAllBoards', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    const old = boardContent('old', 'Old board', 0)
    await database.table('boards').put(old.board)
    await database.table('columns').bulkPut(old.columns)
    await database.table('labels').bulkPut(old.labels)
    await database.table('cards').bulkPut(old.cards)
    await database.table('checklistItems').bulkPut(old.checklistItems)
    await database.table('settings').bulkPut([
      { key: 'sampleBoardSeeded', value: true },
      { key: 'openBoardId', value: 'old' },
    ])
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_4_leaves_only_the_new_rows_opens_the_first_board_and_keeps_the_marker', async () => {
    const first = boardContent('new-a', 'Launch plan', 0)
    const second = boardContent('new-b', 'Team offsite', 1)

    await replaceAllBoards(database, [first, second])

    const rows = await readAllTables()
    expect(rows.boards).toEqual([first.board, second.board])
    expect(rows.columns).toEqual([...first.columns, ...second.columns])
    expect(rows.labels).toEqual([...first.labels, ...second.labels])
    expect(rows.cards).toEqual([...first.cards, ...second.cards])
    expect(rows.checklistItems).toEqual([...first.checklistItems, ...second.checklistItems])
    expect(rows.settings).toEqual([
      { key: 'openBoardId', value: 'new-a' },
      { key: 'sampleBoardSeeded', value: true },
    ])
  })

  it('test_AC_4_no_boards_empties_every_table_and_forgets_the_open_board', async () => {
    await replaceAllBoards(database, [])

    const rows = await readAllTables()
    for (const table of TABLES.slice(0, 5)) expect(rows[table]).toEqual([])
    expect(rows.settings).toEqual([{ key: 'sampleBoardSeeded', value: true }])
  })

  it('test_AC_5_a_write_failing_partway_rolls_back_every_table_and_rethrows', async () => {
    const before = await readAllTables()
    database.table('checklistItems').hook('creating', () => {
      throw new Error('disk full')
    })

    await expect(
      replaceAllBoards(database, [boardContent('new-a', 'Launch plan', 0)]),
    ).rejects.toThrow('disk full')

    expect(await readAllTables()).toEqual(before)
  })
})
