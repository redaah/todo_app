import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { openLanesDatabase, readBoardChecklistProgress, type LanesDatabase } from './index'

// Board 1: c1 (Draft done, Review, Send), c2 (both done), c3 (no items).
// Board 2: x1 (one item). Progress is counted per card of the asked board only.
let databaseName = ''
let database: LanesDatabase

function card(id: string, boardId: string, columnId: string, position: number) {
  return {
    id,
    boardId,
    columnId,
    title: id,
    description: '',
    dueDate: null,
    labelIds: [],
    position,
  }
}
function item(id: string, cardId: string, position: number, done: boolean) {
  return { id, cardId, text: id, done, position }
}

async function seedRows() {
  await database.table('boards').bulkPut([
    { id: 'board-1', name: 'One', position: 0 },
    { id: 'board-2', name: 'Two', position: 1 },
  ])
  await database.table('columns').bulkPut([
    { id: 'col-1', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 },
    { id: 'col-2', boardId: 'board-1', name: 'Done', cardLimit: null, position: 1 },
    { id: 'col-x', boardId: 'board-2', name: 'Ideas', cardLimit: null, position: 0 },
  ])
  await database
    .table('cards')
    .bulkPut([
      card('c1', 'board-1', 'col-1', 0),
      card('c2', 'board-1', 'col-2', 0),
      card('c3', 'board-1', 'col-1', 1),
      card('x1', 'board-2', 'col-x', 0),
    ])
  await database
    .table('checklistItems')
    .bulkPut([
      item('draft', 'c1', 0, true),
      item('review', 'c1', 1, false),
      item('send', 'c1', 2, false),
      item('a', 'c2', 0, true),
      item('b', 'c2', 1, true),
      item('x', 'x1', 0, true),
    ])
}

describe('readBoardChecklistProgress', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedRows()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_3_counts_done_and_total_items_for_each_card_of_the_board', async () => {
    const progress = await readBoardChecklistProgress(database, 'board-1')

    expect(progress.get('c1')).toEqual({ done: 1, total: 3 })
    expect(progress.get('c2')).toEqual({ done: 2, total: 2 })
  })

  it('test_AC_4_a_card_without_items_has_no_progress', async () => {
    const progress = await readBoardChecklistProgress(database, 'board-1')

    expect(progress.get('c3')?.total ?? 0).toBe(0)
  })

  it('test_AC_3_leaves_out_cards_of_other_boards', async () => {
    const progress = await readBoardChecklistProgress(database, 'board-1')

    expect(progress.has('x1')).toBe(false)
    expect((await readBoardChecklistProgress(database, 'board-2')).get('x1')).toEqual({
      done: 1,
      total: 1,
    })
  })

  it('test_AC_4_reflects_a_delete_on_the_next_read', async () => {
    await database.table('checklistItems').delete('draft')

    expect((await readBoardChecklistProgress(database, 'board-1')).get('c1')).toEqual({
      done: 0,
      total: 2,
    })
  })
})
