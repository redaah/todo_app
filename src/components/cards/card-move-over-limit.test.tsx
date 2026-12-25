import { cleanup, render, screen, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import {
  moveCardToPosition,
  openLanesDatabase,
  type Card,
  type LanesDatabase,
} from '../../services/database'

// A holds a1..a3; B (limit 5) holds b1..b5. The board's move action, called as the service
// moveCardToPosition (drags go through it; the e2e specs drive them), puts a2 at the top of B:
// the limit is a warning only, so the move succeeds and B goes over its limit.
let databaseName = ''
let database: LanesDatabase

function buildCard(columnId: 'A' | 'B', number: number): Card {
  const id = `${columnId.toLowerCase()}${number}`
  return {
    id,
    boardId: 'board-1',
    columnId,
    title: id,
    description: '',
    dueDate: null,
    labelIds: [],
    position: number - 1,
  }
}

async function seedBoard() {
  await database.table('boards').put({ id: 'board-1', name: 'Limit board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database.table('columns').bulkPut([
    { id: 'A', boardId: 'board-1', name: 'A', cardLimit: null, position: 0 },
    { id: 'B', boardId: 'board-1', name: 'B', cardLimit: 5, position: 1 },
  ])
  const aCards = [1, 2, 3].map((number) => buildCard('A', number))
  const bCards = [1, 2, 3, 4, 5].map((number) => buildCard('B', number))
  await database.table('cards').bulkPut([...aCards, ...bCards])
}

async function readSavedColumnOrder(columnId: string) {
  const cards: Card[] = await database.table('cards').where('columnId').equals(columnId).toArray()
  return cards
    .sort((left, right) => left.position - right.position)
    .map(({ id, position }) => [id, position])
}

function readListTitles(columnName: string) {
  const list = screen.getByRole('list', { name: `Cards in ${columnName}` })
  return within(list)
    .queryAllByRole('listitem')
    .map((item) => item.textContent?.trim())
}

describe('moving a card into a column at its limit', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedBoard()
  })

  afterEach(async () => {
    cleanup()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_6_service_move_over_the_limit_succeeds_renumbers_both_columns_and_board_shows_6_of_5', async () => {
    render(<LanesApp database={database} />)
    const columnB = await screen.findByRole('region', { name: 'B' })
    await within(columnB).findByText('5 / 5', { exact: true })

    await expect(moveCardToPosition(database, 'a2', 'B', 0)).resolves.toBeUndefined()

    expect(await readSavedColumnOrder('B')).toEqual([
      ['a2', 0],
      ['b1', 1],
      ['b2', 2],
      ['b3', 3],
      ['b4', 4],
      ['b5', 5],
    ])
    expect(await readSavedColumnOrder('A')).toEqual([
      ['a1', 0],
      ['a3', 1],
    ])
    expect(await database.table('cards').get('a2')).toEqual({
      ...buildCard('A', 2),
      columnId: 'B',
      position: 0,
    })
    expect(await within(columnB).findByText('6 / 5', { exact: true })).toBeVisible()
    expect(within(columnB).getByText('Over limit', { exact: true })).toBeInTheDocument()
    const columnA = screen.getByRole('region', { name: 'A' })
    expect(await within(columnA).findByText('2', { exact: true })).toBeVisible()
    expect(readListTitles('B')).toEqual(['a2', 'b1', 'b2', 'b3', 'b4', 'b5'])
    expect(readListTitles('A')).toEqual(['a1', 'a3'])
  })
})
