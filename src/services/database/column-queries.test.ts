import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  addColumnToBoard,
  moveColumnToPosition,
  openLanesDatabase,
  readBoardColumnsAndCards,
  updateColumnSettings,
  type Column,
  type LanesDatabase,
} from './index'

let databaseName = ''
let database: LanesDatabase

const column = (id: string, boardId: string, position: number): Column => ({
  id,
  boardId,
  name: id.toUpperCase(),
  cardLimit: null,
  position,
})
const OTHER_BOARD_COLUMN = column('x', 'board-2', 0)

async function seedColumns() {
  await database.table('boards').bulkPut([
    { id: 'board-1', name: 'One', position: 0 },
    { id: 'board-2', name: 'Two', position: 1 },
  ])
  // Stored out of position order on purpose.
  await database
    .table('columns')
    .bulkPut([column('c', 'board-1', 2), column('a', 'board-1', 0), column('b', 'board-1', 1)])
  await database.table('columns').put(OTHER_BOARD_COLUMN)
}

async function readColumnOrder(boardId: string) {
  const { columns } = await readBoardColumnsAndCards(database, boardId)
  return columns.map(({ id, position }) => [id, position])
}

describe('column queries', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedColumns()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it('reads only the board’s columns, sorted by position', async () => {
    expect(await readColumnOrder('board-1')).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 2],
    ])
  })

  it('adds a column at the end with no limit', async () => {
    const added = await addColumnToBoard(database, 'board-1', 'Review')

    expect(added).toMatchObject({
      boardId: 'board-1',
      name: 'Review',
      cardLimit: null,
      position: 3,
    })
    expect(await database.table('columns').get(added.id)).toEqual(added)
    expect(await readColumnOrder('board-2')).toEqual([['x', 0]])
  })

  it('refuses to add a column to a missing board', async () => {
    await expect(addColumnToBoard(database, 'no-board', 'Review')).rejects.toThrow(
      'Board not found',
    )
    expect(await database.table('columns').count()).toBe(4)
  })

  it.each([
    ['a blank name', '   '],
    ['a 61-character name', 'c'.repeat(61)],
  ])('refuses to add %s and adds nothing', async (_case, name) => {
    await expect(addColumnToBoard(database, 'board-1', name)).rejects.toThrow()
    expect(await database.table('columns').count()).toBe(4)
  })

  it('updates only the fields it is given', async () => {
    await updateColumnSettings(database, 'b', { cardLimit: 5 })
    await updateColumnSettings(database, 'b', { name: 'Doing' })
    expect(await database.table('columns').get('b')).toEqual({
      ...column('b', 'board-1', 1),
      name: 'Doing',
      cardLimit: 5,
    })

    await updateColumnSettings(database, 'b', { cardLimit: null })
    expect(await database.table('columns').get('b')).toMatchObject({
      name: 'Doing',
      cardLimit: null,
    })
  })

  it.each([
    ['a missing column', 'nope', { name: 'Doing' }, 'Column not found'],
    ['limit 0', 'b', { cardLimit: 0 }, undefined],
    ['limit 100', 'b', { cardLimit: 100 }, undefined],
    ['a blank name', 'b', { name: '' }, undefined],
  ])('refuses %s and changes nothing', async (_case, columnId, settings, message) => {
    const saved = await updateColumnSettings(database, columnId, settings).then(
      () => 'saved',
      (error: unknown) => error,
    )

    expect(saved).toBeInstanceOf(Error)
    if (message) expect(saved).toHaveProperty('message', message)
    expect(await database.table('columns').get('b')).toEqual(column('b', 'board-1', 1))
  })

  it('moves a column and renumbers its siblings 0..n-1', async () => {
    await moveColumnToPosition(database, 'c', 0)
    expect(await readColumnOrder('board-1')).toEqual([
      ['c', 0],
      ['a', 1],
      ['b', 2],
    ])

    await moveColumnToPosition(database, 'c', 2)
    expect(await readColumnOrder('board-1')).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 2],
    ])
    expect(await database.table('columns').get('x')).toEqual(OTHER_BOARD_COLUMN)
  })

  it('refuses a position outside the board with a RangeError', async () => {
    await expect(moveColumnToPosition(database, 'a', 3)).rejects.toThrow(RangeError)
    await expect(moveColumnToPosition(database, 'a', -1)).rejects.toThrow(RangeError)
    expect(await readColumnOrder('board-1')).toEqual([
      ['a', 0],
      ['b', 1],
      ['c', 2],
    ])
  })
})
