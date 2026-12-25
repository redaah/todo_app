import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  createBoardLabel,
  openLanesDatabase,
  readBoardLabels,
  type Label,
  type LanesDatabase,
} from './index'

// Board 1 has four labels stored out of name order; board 2 has 'Later'. Card c1 is on board 1.
let databaseName = ''
let database: LanesDatabase

const SEEDED_LABELS: Label[] = [
  { id: 'l-1', boardId: 'board-1', name: 'Zeta', colour: 'blue' },
  { id: 'l-2', boardId: 'board-1', name: 'docs', colour: 'yellow' },
  { id: 'l-3', boardId: 'board-1', name: 'Bug', colour: 'red' },
  { id: 'l-4', boardId: 'board-1', name: 'apple', colour: 'green' },
  { id: 'l-later', boardId: 'board-2', name: 'Later', colour: 'purple' },
]
const SEEDED_CARD = {
  id: 'c1',
  boardId: 'board-1',
  columnId: 'col-1',
  title: 'Draft blog post',
  description: '',
  dueDate: null,
  labelIds: ['l-3'],
  position: 0,
}

async function seedLabels() {
  await database.table('boards').bulkPut([
    { id: 'board-1', name: 'One', position: 0 },
    { id: 'board-2', name: 'Two', position: 1 },
  ])
  await database
    .table('columns')
    .put({ id: 'col-1', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  await database.table('cards').put(SEEDED_CARD)
  await database.table('labels').bulkPut(SEEDED_LABELS)
}

describe('label queries', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedLabels()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_5_reads_only_this_boards_labels_sorted_by_name_ignoring_case', async () => {
    const labels = await readBoardLabels(database, 'board-1')

    expect(labels.map(({ name }) => name)).toEqual(['apple', 'Bug', 'docs', 'Zeta'])
    expect(labels).toContainEqual(SEEDED_LABELS[1])
    expect((await readBoardLabels(database, 'board-2')).map(({ id }) => id)).toEqual(['l-later'])
  })

  it('test_AC_4_creates_a_label_on_the_board_without_attaching_it_to_any_card', async () => {
    const created = await createBoardLabel(database, 'board-1', 'Urgent', 'red')

    expect(created).toEqual({
      id: expect.any(String),
      boardId: 'board-1',
      name: 'Urgent',
      colour: 'red',
    })
    expect(await database.table('labels').get(created.id)).toEqual(created)
    expect(await database.table('labels').count()).toBe(SEEDED_LABELS.length + 1)
    expect(await database.table('cards').get('c1')).toEqual(SEEDED_CARD)
  })

  it('test_AC_5_allows_a_name_that_exists_only_on_another_board', async () => {
    const created = await createBoardLabel(database, 'board-1', 'Later', 'orange')

    expect(created).toMatchObject({ boardId: 'board-1', name: 'Later', colour: 'orange' })
    expect((await readBoardLabels(database, 'board-2')).map(({ id }) => id)).toEqual(['l-later'])
  })

  it.each([
    ['the same name', 'Bug'],
    ['the same name in another case', 'DOCS'],
  ])('test_AC_6_refuses_%s_on_the_board_and_stores_nothing', async (_case, name) => {
    await expect(createBoardLabel(database, 'board-1', name, 'blue')).rejects.toThrow(
      'A label with this name already exists',
    )
    expect(await database.table('labels').count()).toBe(SEEDED_LABELS.length)
  })

  it('test_AC_4_refuses_a_missing_board_and_stores_nothing', async () => {
    await expect(createBoardLabel(database, 'nope', 'Urgent', 'red')).rejects.toThrow(
      'Board not found',
    )
    expect(await database.table('labels').count()).toBe(SEEDED_LABELS.length)
  })
})
