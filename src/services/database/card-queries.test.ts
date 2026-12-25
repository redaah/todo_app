import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  addCardToColumn,
  moveCardToPosition,
  openLanesDatabase,
  type Card,
  type LanesDatabase,
} from './index'

// Board 1: A (a0, a1, a2), B (b0, b1, limit 2), C (empty). Board 2: X (x0).
// Refused moves live in card-queries-refusals.test.ts.
let databaseName = ''
let database: LanesDatabase

function card(id: string, columnId: string, position: number, boardId = 'board-1'): Card {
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
const SEEDED_CARDS = [
  card('a2', 'A', 2),
  card('a0', 'A', 0),
  card('a1', 'A', 1),
  card('b0', 'B', 0),
  card('b1', 'B', 1),
  card('x0', 'X', 0, 'board-2'),
]

async function seedCards() {
  await database.table('boards').bulkPut([
    { id: 'board-1', name: 'One', position: 0 },
    { id: 'board-2', name: 'Two', position: 1 },
  ])
  await database.table('columns').bulkPut([
    { id: 'A', boardId: 'board-1', name: 'A', cardLimit: null, position: 0 },
    { id: 'B', boardId: 'board-1', name: 'B', cardLimit: 2, position: 1 },
    { id: 'C', boardId: 'board-1', name: 'C', cardLimit: null, position: 2 },
    { id: 'X', boardId: 'board-2', name: 'X', cardLimit: null, position: 0 },
  ])
  await database.table('cards').bulkPut(SEEDED_CARDS)
}

async function readColumnOrder(columnId: string) {
  const cards: Card[] = await database.table('cards').where('columnId').equals(columnId).toArray()
  return cards.sort((left, right) => left.position - right.position).map(({ id }) => id)
}

async function expectPositionsZeroToN(columnId: string) {
  const cards: Card[] = await database.table('cards').where('columnId').equals(columnId).toArray()
  const positions = cards.map(({ position }) => position).sort((left, right) => left - right)
  expect(positions).toEqual(cards.map((_card, index) => index))
}

describe('card queries', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedCards()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_1_adds_a_card_last_with_empty_details_and_the_column_board', async () => {
    const added = await addCardToColumn(database, 'A', 'Write press release')

    expect(added).toEqual({
      id: expect.any(String),
      boardId: 'board-1',
      columnId: 'A',
      title: 'Write press release',
      description: '',
      dueDate: null,
      labelIds: [],
      position: 3,
    })
    expect(await database.table('cards').get(added.id)).toEqual(added)
    expect(await readColumnOrder('A')).toEqual(['a0', 'a1', 'a2', added.id])
  })

  it('test_AC_1_adds_to_an_empty_column_at_position_0_then_1', async () => {
    const first = await addCardToColumn(database, 'C', 'First')
    const second = await addCardToColumn(database, 'C', 'Second')

    expect(first).toMatchObject({ columnId: 'C', boardId: 'board-1', position: 0 })
    expect(second).toMatchObject({ columnId: 'C', boardId: 'board-1', position: 1 })
    expect(await readColumnOrder('C')).toEqual([first.id, second.id])
  })

  it('test_AC_1_refuses_a_missing_column_and_stores_nothing', async () => {
    await expect(addCardToColumn(database, 'nope', 'Lost')).rejects.toThrow('Column not found')
    expect(await database.table('cards').count()).toBe(SEEDED_CARDS.length)
  })

  it('test_AC_3_moves_a_card_between_two_cards_of_another_column_and_renumbers_both', async () => {
    await moveCardToPosition(database, 'a0', 'B', 1)

    expect(await readColumnOrder('A')).toEqual(['a1', 'a2'])
    expect(await readColumnOrder('B')).toEqual(['b0', 'a0', 'b1'])
    await expectPositionsZeroToN('A')
    await expectPositionsZeroToN('B')
    expect(await database.table('cards').get('x0')).toEqual(card('x0', 'X', 0, 'board-2'))
  })

  it('test_AC_3_moves_a_card_into_an_empty_column_and_to_the_end_of_a_column', async () => {
    await moveCardToPosition(database, 'a1', 'C', 0)
    await moveCardToPosition(database, 'a0', 'B', 2)

    expect(await readColumnOrder('C')).toEqual(['a1'])
    expect(await readColumnOrder('B')).toEqual(['b0', 'b1', 'a0'])
    expect(await readColumnOrder('A')).toEqual(['a2'])
    expect(await database.table('cards').get('a2')).toMatchObject({ position: 0 })
  })

  it('test_AC_4_moves_a_card_within_its_column_both_ways', async () => {
    await moveCardToPosition(database, 'a0', 'A', 1)
    expect(await readColumnOrder('A')).toEqual(['a1', 'a0', 'a2'])

    await moveCardToPosition(database, 'a2', 'A', 0)
    expect(await readColumnOrder('A')).toEqual(['a2', 'a1', 'a0'])
    await expectPositionsZeroToN('A')
  })
})
