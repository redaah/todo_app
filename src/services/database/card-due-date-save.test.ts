import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { openLanesDatabase, updateCardDetails, type Card, type LanesDatabase } from './index'

// F9: the card editor's one Save also writes the due date (a local 'YYYY-MM-DD' or null).
let databaseName = ''
let database: LanesDatabase

const SEEDED_CARD: Card = {
  id: 'c1',
  boardId: 'board-1',
  columnId: 'col-1',
  title: 'Write report',
  description: 'Notes',
  dueDate: null,
  labelIds: [],
  position: 0,
}
const UNCHANGED_DETAILS = { title: 'Write report', description: 'Notes', labelIds: [] }

async function seedCard() {
  await database.table('boards').put({ id: 'board-1', name: 'One', position: 0 })
  await database
    .table('columns')
    .put({ id: 'col-1', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  await database.table('cards').put(SEEDED_CARD)
}

describe('updateCardDetails with a due date', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedCard()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_2_stores_the_due_date_string_and_keeps_every_other_field', async () => {
    await updateCardDetails(database, 'c1', { ...UNCHANGED_DETAILS, dueDate: '2026-03-09' })

    expect(await database.table('cards').get('c1')).toEqual({
      ...SEEDED_CARD,
      dueDate: '2026-03-09',
    })
  })

  it('test_AC_2_null_clears_a_stored_due_date', async () => {
    await database.table('cards').update('c1', { dueDate: '2026-03-11' })
    await updateCardDetails(database, 'c1', { ...UNCHANGED_DETAILS, dueDate: null })

    expect(await database.table('cards').get('c1')).toEqual(SEEDED_CARD)
  })

  it.each([
    ['a day that does not exist', '2026-02-30'],
    ['a US-style date', '03/09/2026'],
    ['an empty string', ''],
    ['a date with a time', '2026-03-09T10:00'],
  ])('test_AC_2_refuses_%s_and_changes_nothing', async (_case, dueDate) => {
    await expect(
      updateCardDetails(database, 'c1', { ...UNCHANGED_DETAILS, title: 'Changed', dueDate }),
    ).rejects.toThrow('Invalid due date')
    expect(await database.table('cards').toArray()).toEqual([SEEDED_CARD])
  })

  it('test_AC_2_refuses_a_due_date_for_a_missing_card_and_changes_nothing', async () => {
    await expect(
      updateCardDetails(database, 'nope', { ...UNCHANGED_DETAILS, dueDate: '2026-03-09' }),
    ).rejects.toThrow('Card not found')
    expect(await database.table('cards').toArray()).toEqual([SEEDED_CARD])
  })
})
