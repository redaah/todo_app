import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  openLanesDatabase,
  readCardEditorContext,
  updateCardDetails,
  type Card,
  type LanesDatabase,
} from './index'

// Board 1: column 'In review' holds c1 (label l-bug) and c2. Board 2 has label l-later.
let databaseName = ''
let database: LanesDatabase

function card(id: string, position: number, labelIds: string[]): Card {
  return {
    id,
    boardId: 'board-1',
    columnId: 'col-1',
    title: `Card ${id}`,
    description: 'Old notes',
    dueDate: '2026-03-20',
    labelIds,
    position,
  }
}
const SEEDED_CARDS = [card('c1', 0, ['l-bug']), card('c2', 1, [])]

async function seedCards() {
  await database.table('boards').bulkPut([
    { id: 'board-1', name: 'One', position: 0 },
    { id: 'board-2', name: 'Two', position: 1 },
  ])
  await database
    .table('columns')
    .put({ id: 'col-1', boardId: 'board-1', name: 'In review', cardLimit: null, position: 0 })
  await database.table('labels').bulkPut([
    { id: 'l-bug', boardId: 'board-1', name: 'Bug', colour: 'red' },
    { id: 'l-docs', boardId: 'board-1', name: 'Docs', colour: 'yellow' },
    { id: 'l-later', boardId: 'board-2', name: 'Later', colour: 'purple' },
  ])
  await database.table('cards').bulkPut(SEEDED_CARDS)
}

describe('card details queries', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedCards()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_1_saves_title_description_as_typed_and_labels_and_keeps_every_other_field', async () => {
    const description = '  Line one\n\n<b>Line two</b>  '
    await updateCardDetails(database, 'c1', {
      title: 'Publish blog post',
      description,
      labelIds: ['l-docs'],
      dueDate: '2026-03-20',
    })

    expect(await database.table('cards').get('c1')).toEqual({
      ...SEEDED_CARDS[0],
      title: 'Publish blog post',
      description,
      labelIds: ['l-docs'],
    })
    expect(await database.table('cards').get('c2')).toEqual(SEEDED_CARDS[1])
  })

  it('test_AC_4_stores_each_label_once_and_an_empty_list_detaches_all', async () => {
    await updateCardDetails(database, 'c2', {
      title: 'Card c2',
      description: 'Old notes',
      labelIds: ['l-docs', 'l-bug', 'l-docs'],
      dueDate: null,
    })
    expect((await database.table('cards').get('c2')).labelIds).toEqual(['l-docs', 'l-bug'])

    await updateCardDetails(database, 'c1', {
      title: 'Card c1',
      description: '',
      labelIds: [],
      dueDate: null,
    })
    expect((await database.table('cards').get('c1')).labelIds).toEqual([])
  })

  it.each([
    ['a missing card', 'nope', ['l-bug'], 'Card not found'],
    ['a label from another board', 'c1', ['l-later'], "Label is not on this card's board"],
    ['a label that does not exist', 'c1', ['l-gone'], "Label is not on this card's board"],
  ])('test_AC_5_refuses_%s_and_changes_nothing', async (_case, cardId, labelIds, message) => {
    await expect(
      updateCardDetails(database, cardId, {
        title: 'Changed',
        description: 'New',
        labelIds,
        dueDate: null,
      }),
    ).rejects.toThrow(message)
    expect(await database.table('cards').toArray()).toEqual(SEEDED_CARDS)
  })

  it('test_AC_1_reads_the_card_with_its_column_name_for_the_editor', async () => {
    expect(await readCardEditorContext(database, 'c2')).toEqual({
      card: SEEDED_CARDS[1],
      columnName: 'In review',
    })
    expect(await readCardEditorContext(database, 'nope')).toBeNull()
  })
})
