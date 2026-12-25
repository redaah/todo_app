import { cleanup, render, screen, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type Card, type LanesDatabase } from '../../services/database'
import { describeColumnDeletion } from './column-card-count'

// Renders the whole app on a test database (no sample board), so later items can add
// required props to the columns view. Cards are written straight to Dexie (adding cards is F3).
let databaseName = ''
let database: LanesDatabase

function buildCard(columnId: string, index: number): Card {
  return {
    id: `${columnId}-card-${index}`,
    boardId: 'board-1',
    columnId,
    title: `Task ${index + 1} of ${columnId}`,
    description: '',
    dueDate: null,
    labelIds: [],
    position: index,
  }
}

async function seedBoard(doingCardCount: number) {
  await database.table('boards').put({ id: 'board-1', name: 'Count board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database.table('columns').bulkPut([
    { id: 'todo', boardId: 'board-1', name: 'Todo', cardLimit: null, position: 0 },
    { id: 'doing', boardId: 'board-1', name: 'Doing', cardLimit: 5, position: 1 },
  ])
  const todoCards = [0, 1].map((index) => buildCard('todo', index))
  const doingCards = Array.from({ length: doingCardCount }, (_, index) => buildCard('doing', index))
  await database.table('cards').bulkPut([...todoCards, ...doingCards])
}

async function findDoingColumn() {
  return screen.findByRole('region', { name: 'Doing' })
}

function expectNoOverLimitText(column: HTMLElement) {
  expect(within(column).queryByText('Over limit')).not.toBeInTheDocument()
  expect(within(column).queryByTitle('Over limit')).not.toBeInTheDocument()
}

describe('column card count in the header', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
  })

  afterEach(async () => {
    cleanup()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_3_six_cards_over_limit_5_show_6_of_5_and_over_limit', async () => {
    await seedBoard(6)
    render(<LanesApp database={database} />)

    const doing = await findDoingColumn()
    expect(await within(doing).findByText('6 / 5', { exact: true })).toBeVisible()
    expect(within(doing).getByText('Over limit', { exact: true })).toBeInTheDocument()
  })

  it('test_AC_3_count_follows_5_then_3_cards_then_the_removed_limit', async () => {
    await seedBoard(6)
    render(<LanesApp database={database} />)
    const doing = await findDoingColumn()
    await within(doing).findByText('6 / 5', { exact: true })

    await database.table('cards').delete('doing-card-5')
    expect(await within(doing).findByText('5 / 5', { exact: true })).toBeVisible()
    expectNoOverLimitText(doing)

    await database.table('cards').bulkDelete(['doing-card-3', 'doing-card-4'])
    expect(await within(doing).findByText('3 / 5', { exact: true })).toBeVisible()
    expectNoOverLimitText(doing)

    await database.table('columns').update('doing', { cardLimit: null })
    expect(await within(doing).findByText('3', { exact: true })).toBeVisible()
    expect(within(doing).queryByText('3 / 5', { exact: true })).not.toBeInTheDocument()
    expectNoOverLimitText(doing)
  })

  it('test_AC_3_each_column_counts_only_its_own_cards', async () => {
    await seedBoard(3)
    render(<LanesApp database={database} />)

    const todo = await screen.findByRole('region', { name: 'Todo' })
    expect(await within(todo).findByText('2', { exact: true })).toBeVisible()
    expect(within(await findDoingColumn()).getByText('3 / 5', { exact: true })).toBeVisible()
    expectNoOverLimitText(todo)
  })
})

describe('describeColumnDeletion', () => {
  it('test_AC_5_uses_the_singular_for_one_card', () => {
    expect(describeColumnDeletion('X', 1)).toBe('Delete column "X" and its 1 card?')
  })

  it('test_AC_5_uses_the_plural_for_two_cards', () => {
    expect(describeColumnDeletion('Doing', 2)).toBe('Delete column "Doing" and its 2 cards?')
  })
})
