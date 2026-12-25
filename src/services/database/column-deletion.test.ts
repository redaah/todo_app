import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { deleteColumnWithCards, openLanesDatabase, type LanesDatabase } from './index'

let databaseName = ''
let database: LanesDatabase

const card = (id: string, boardId: string, columnId: string, position: number) => ({
  id,
  boardId,
  columnId,
  title: id,
  description: '',
  dueDate: null,
  labelIds: [],
  position,
})
const item = (id: string, cardId: string) => ({ id, cardId, text: id, done: false, position: 0 })

// board-1: todo (1 card), doing (2 cards with checklist items), done (0). board-2: other (1 card).
async function seedRows() {
  await database.table('boards').bulkPut([
    { id: 'board-1', name: 'One', position: 0 },
    { id: 'board-2', name: 'Two', position: 1 },
  ])
  await database.table('columns').bulkPut([
    { id: 'todo', boardId: 'board-1', name: 'Todo', cardLimit: null, position: 0 },
    { id: 'doing', boardId: 'board-1', name: 'Doing', cardLimit: 3, position: 1 },
    { id: 'done', boardId: 'board-1', name: 'Done', cardLimit: null, position: 2 },
    { id: 'other', boardId: 'board-2', name: 'Other', cardLimit: null, position: 0 },
  ])
  await database
    .table('cards')
    .bulkPut([
      card('t1', 'board-1', 'todo', 0),
      card('d1', 'board-1', 'doing', 0),
      card('d2', 'board-1', 'doing', 1),
      card('o1', 'board-2', 'other', 0),
    ])
  await database
    .table('checklistItems')
    .bulkPut([item('i-d1', 'd1'), item('i-d2', 'd2'), item('i-t1', 't1'), item('i-o1', 'o1')])
}

const readIds = async (tableName: string) =>
  (await database.table(tableName).toArray()).map((row: { id: string }) => row.id).sort()

describe('deleteColumnWithCards', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedRows()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it('removes the column, its cards and their checklist items, and returns the card count', async () => {
    expect(await deleteColumnWithCards(database, 'doing')).toBe(2)

    expect(await readIds('columns')).toEqual(['done', 'other', 'todo'])
    expect(await readIds('cards')).toEqual(['o1', 't1'])
    expect(await readIds('checklistItems')).toEqual(['i-o1', 'i-t1'])
  })

  it('renumbers the board’s other columns and leaves other boards alone', async () => {
    await deleteColumnWithCards(database, 'todo')

    expect(await database.table('columns').get('doing')).toMatchObject({
      position: 0,
      cardLimit: 3,
    })
    expect(await database.table('columns').get('done')).toMatchObject({ position: 1 })
    expect(await database.table('columns').get('other')).toMatchObject({ position: 0 })
    expect(await database.table('cards').get('o1')).toEqual(card('o1', 'board-2', 'other', 0))
  })

  it('deletes an empty column and returns 0', async () => {
    expect(await deleteColumnWithCards(database, 'done')).toBe(0)
    expect(await readIds('columns')).toEqual(['doing', 'other', 'todo'])
    expect(await readIds('cards')).toEqual(['d1', 'd2', 'o1', 't1'])
  })

  it('refuses a missing column and deletes nothing', async () => {
    await expect(deleteColumnWithCards(database, 'nope')).rejects.toThrow('Column not found')
    expect(await readIds('columns')).toEqual(['doing', 'done', 'other', 'todo'])
  })
})
