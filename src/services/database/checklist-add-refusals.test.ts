import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { addChecklistItem, openLanesDatabase, type LanesDatabase } from './index'

// addChecklistItem checks its own precondition (1–200 characters, not blank) instead of trusting
// the editor, so a bad caller can never store an empty or oversized item. Card c1 has no items.
let databaseName = ''
let database: LanesDatabase

async function seedCard() {
  await database.table('boards').put({ id: 'board-1', name: 'One', position: 0 })
  await database
    .table('columns')
    .put({ id: 'col-1', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  await database.table('cards').put({
    id: 'c1',
    boardId: 'board-1',
    columnId: 'col-1',
    title: 'Write report',
    description: '',
    dueDate: null,
    labelIds: [],
    position: 0,
  })
}

describe('addChecklistItem refusals', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedCard()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it.each([
    ['blank text', ''],
    ['spaces-only text', '    '],
    ['201 characters', 'z'.repeat(201)],
  ])('test_AC_3_refuses_%s_and_stores_nothing', async (_case, text) => {
    await expect(addChecklistItem(database, 'c1', text)).rejects.toThrow()
    expect(await database.table('checklistItems').count()).toBe(0)
  })

  it('test_AC_3_stores_an_item_of_exactly_200_characters', async () => {
    const longest = 'z'.repeat(200)

    const added = await addChecklistItem(database, 'c1', longest)

    expect(added).toMatchObject({ cardId: 'c1', text: longest, done: false, position: 0 })
    expect((await database.table('checklistItems').get(added.id)).text).toBe(longest)
  })
})
