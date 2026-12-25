import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { moveCardToPosition, openLanesDatabase, type Card, type LanesDatabase } from './index'

// Moves the service must refuse, leaving every card exactly as it was.
// Board 1: A (a0, a1, a2), B (b0, b1, limit 2). Board 2: X (x0).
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
  card('a0', 'A', 0),
  card('a1', 'A', 1),
  card('a2', 'A', 2),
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
    { id: 'X', boardId: 'board-2', name: 'X', cardLimit: null, position: 0 },
  ])
  await database.table('cards').bulkPut(SEEDED_CARDS)
}

async function expectCardsUnchanged() {
  const cards: Card[] = await database.table('cards').toArray()
  expect(cards).toHaveLength(SEEDED_CARDS.length)
  expect(cards.sort((left, right) => left.id.localeCompare(right.id))).toEqual(SEEDED_CARDS)
}

describe('card queries: refused moves', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedCards()
  })

  afterEach(async () => {
    database.close()
    await Dexie.delete(databaseName)
  })

  it.each([
    ['past the end of another column', 'a0', 'B', 3],
    ['below zero', 'a0', 'B', -1],
    ['past the last slot of its own column', 'a0', 'A', 3],
  ])('test_AC_3_refuses_a_position_%s_with_a_RangeError', async (_case, id, columnId, position) => {
    await expect(moveCardToPosition(database, id, columnId, position)).rejects.toThrow(RangeError)
    await expectCardsUnchanged()
  })

  it.each([
    ['a missing card', 'nope', 'B', 'Card not found'],
    ['a missing column', 'a0', 'nope', 'Column not found'],
    ['a column on another board', 'a0', 'X', 'Card and column are on different boards'],
  ])('test_AC_3_refuses_%s_and_changes_nothing', async (_case, id, columnId, message) => {
    await expect(moveCardToPosition(database, id, columnId, 0)).rejects.toThrow(message)
    await expectCardsUnchanged()
  })
})
