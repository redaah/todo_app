import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  addChecklistItem,
  deleteChecklistItem,
  openLanesDatabase,
  readCardChecklistItems,
  setChecklistItemDone,
  type ChecklistItem,
  type LanesDatabase,
} from './index'

// Card c1 has Draft (done, 0), Review (1), Send (2); card c2 has Other (0). Item ids sort in
// the reverse of position order, so a read that skips sorting by position comes back wrong.
let databaseName = ''
let database: LanesDatabase

function item(id: string, cardId: string, text: string, position: number, done = false) {
  return { id, cardId, text, done, position } satisfies ChecklistItem
}
const OTHER_ITEM = item('i-other', 'c2', 'Other', 0)
const SEEDED_ITEMS = [
  item('i-a-send', 'c1', 'Send', 2),
  item('i-c-draft', 'c1', 'Draft', 0, true),
  item('i-b-review', 'c1', 'Review', 1),
  OTHER_ITEM,
]

async function seedRows() {
  await database.table('boards').put({ id: 'board-1', name: 'One', position: 0 })
  await database
    .table('columns')
    .put({ id: 'col-1', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  const card = { boardId: 'board-1', columnId: 'col-1', description: '', dueDate: null }
  await database.table('cards').bulkPut([
    { ...card, id: 'c1', title: 'Write report', labelIds: [], position: 0 },
    { ...card, id: 'c2', title: 'Book venue', labelIds: [], position: 1 },
  ])
  await database.table('checklistItems').bulkPut(SEEDED_ITEMS)
}

async function readSavedItems(cardId: string) {
  const items: ChecklistItem[] = await database
    .table('checklistItems')
    .where('cardId')
    .equals(cardId)
    .toArray()
  return items.sort((left, right) => left.position - right.position)
}

describe('checklist queries', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedRows()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_3_reads_a_cards_items_in_position_order', async () => {
    const items = await readCardChecklistItems(database, 'c1')

    expect(items.map(({ text }) => text)).toEqual(['Draft', 'Review', 'Send'])
    expect(items[0]).toEqual(item('i-c-draft', 'c1', 'Draft', 0, true))
    expect(await readCardChecklistItems(database, 'c-none')).toEqual([])
  })

  it('test_AC_3_adds_an_item_last_and_unticked', async () => {
    const added = await addChecklistItem(database, 'c1', 'Publish')

    expect(added).toEqual({
      id: expect.any(String),
      cardId: 'c1',
      text: 'Publish',
      done: false,
      position: 3,
    })
    expect(added.id).not.toBe('')
    expect(await database.table('checklistItems').get(added.id)).toEqual(added)
    const first = await addChecklistItem(database, 'c2', 'Second')
    expect(first.position).toBe(1)
  })

  it('test_AC_3_refuses_an_item_for_a_missing_card_and_stores_nothing', async () => {
    await expect(addChecklistItem(database, 'nope', 'Lost')).rejects.toThrow('Card not found')
    expect(await database.table('checklistItems').count()).toBe(SEEDED_ITEMS.length)
  })

  it('test_AC_3_ticks_and_unticks_one_item_only', async () => {
    await setChecklistItemDone(database, 'i-b-review', true)
    expect((await database.table('checklistItems').get('i-b-review')).done).toBe(true)

    await setChecklistItemDone(database, 'i-c-draft', false)
    expect(await readSavedItems('c1')).toEqual([
      item('i-c-draft', 'c1', 'Draft', 0, false),
      item('i-b-review', 'c1', 'Review', 1, true),
      item('i-a-send', 'c1', 'Send', 2),
    ])
    expect(await database.table('checklistItems').get('i-other')).toEqual(OTHER_ITEM)
  })

  it('test_AC_3_refuses_to_tick_a_missing_item', async () => {
    await expect(setChecklistItemDone(database, 'nope', true)).rejects.toThrow(
      'Checklist item not found',
    )
  })

  it('test_AC_4_deleting_renumbers_the_cards_other_items_from_zero', async () => {
    await deleteChecklistItem(database, 'i-c-draft')

    expect(await readSavedItems('c1')).toEqual([
      item('i-b-review', 'c1', 'Review', 0),
      item('i-a-send', 'c1', 'Send', 1),
    ])
    await deleteChecklistItem(database, 'i-a-send')
    expect(await readSavedItems('c1')).toEqual([item('i-b-review', 'c1', 'Review', 0)])
    expect(await database.table('checklistItems').get('i-other')).toEqual(OTHER_ITEM)
  })

  it('test_AC_4_deleting_every_item_leaves_none_for_the_card', async () => {
    for (const id of ['i-b-review', 'i-c-draft', 'i-a-send'])
      await deleteChecklistItem(database, id)

    expect(await database.table('checklistItems').where('cardId').equals('c1').count()).toBe(0)
    expect(await database.table('checklistItems').toArray()).toEqual([OTHER_ITEM])
  })

  it('test_AC_4_refuses_to_delete_a_missing_item_and_changes_nothing', async () => {
    await expect(deleteChecklistItem(database, 'nope')).rejects.toThrow('Checklist item not found')
    expect(await database.table('checklistItems').count()).toBe(SEEDED_ITEMS.length)
  })
})
