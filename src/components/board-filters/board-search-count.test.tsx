import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import type { LanesDatabase } from '../../services/database'
import {
  deleteFilterTestDatabase,
  findSearchField,
  openFilterTestDatabase,
  readAllRows,
  readShownCardTitles,
  seedFilterTestBoard,
  settlePendingWork,
} from './board-filter-test-board'

// 10 cards: 'Todo' (limit 10, 4 cards: pill '4 / 10') and 'Doing' (limit 5, 6 cards: '6 / 5',
// over its limit). 'press' is in the title of 'Press kit' (Doing) and the description of
// 'Book the venue' (Todo). No card has a date, so the real clock cannot change the result.
const TODO_TITLES = ['Book the venue', 'Order badges', 'Plan the agenda', 'Hire a photographer']
const DOING_TITLES = [
  'Draft speaker notes',
  'Press kit',
  'Test the projector',
  'Print name tags',
  'Arrange catering',
  'Set up wifi',
]
let database: LanesDatabase

async function renderSeededBoard() {
  await seedFilterTestBoard(database, [
    {
      id: 'todo',
      name: 'Todo',
      cardLimit: 10,
      cards: TODO_TITLES.map((title, index) => ({
        title,
        description: index === 0 ? 'Call the press' : 'Ask for a quote',
      })),
    },
    { id: 'doing', name: 'Doing', cardLimit: 5, cards: DOING_TITLES.map((title) => ({ title })) },
  ])
  render(<LanesApp database={database} />)
  const doing = await screen.findByRole('region', { name: 'Doing' })
  await within(doing).findByText('6 / 5', { exact: true })
  await waitFor(() => expect(readShownCardTitles('Doing')).toEqual(DOING_TITLES))
  return { doing, rowsBefore: await readAllRows(database) }
}

describe('searching the board', () => {
  beforeEach(async () => {
    database = await openFilterTestDatabase()
  })

  afterEach(async () => {
    await deleteFilterTestDatabase(database)
  })

  it('test_AC_2_press_shows_the_title_match_and_the_description_match_with_2_of_10_cards', async () => {
    await renderSeededBoard()

    fireEvent.change(await findSearchField(), { target: { value: 'press' } })

    expect(await screen.findByText('2 of 10 cards', { exact: true })).toBeVisible()
    expect(readShownCardTitles('Todo')).toEqual(['Book the venue'])
    expect(readShownCardTitles('Doing')).toEqual(['Press kit'])
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeVisible()
  })

  it('test_AC_2_header_counts_keep_saved_totals_6_of_5_over_limit_while_filtered', async () => {
    const { doing } = await renderSeededBoard()

    fireEvent.change(await findSearchField(), { target: { value: 'press' } })

    await screen.findByText('2 of 10 cards', { exact: true })
    expect(within(doing).getByText('6 / 5', { exact: true })).toBeVisible()
    expect(within(doing).getByText('Over limit', { exact: true })).toBeInTheDocument()
    const todo = screen.getByRole('region', { name: 'Todo' })
    expect(within(todo).getByText('4 / 10', { exact: true })).toBeVisible()
  })

  it('test_AC_2_clearing_the_search_shows_all_10_in_order_without_the_count_and_rows_unchanged', async () => {
    const { doing, rowsBefore } = await renderSeededBoard()
    const searchField = await findSearchField()
    fireEvent.change(searchField, { target: { value: 'press' } })
    await screen.findByText('2 of 10 cards', { exact: true })

    fireEvent.change(searchField, { target: { value: '' } })

    await waitFor(() => expect(readShownCardTitles('Doing')).toEqual(DOING_TITLES))
    expect(readShownCardTitles('Todo')).toEqual(TODO_TITLES)
    expect(screen.queryByText(/of 10 cards/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument()
    expect(within(doing).getByText('6 / 5', { exact: true })).toBeVisible()
    const todo = screen.getByRole('region', { name: 'Todo' })
    expect(within(todo).getByText('4 / 10', { exact: true })).toBeVisible()
    await settlePendingWork(database)
    expect(await readAllRows(database)).toEqual(rowsBefore)
  })

  it('test_AC_2_spaces_only_search_is_no_filter_so_all_cards_show_and_no_count', async () => {
    await renderSeededBoard()

    const searchField = await findSearchField()
    fireEvent.change(searchField, { target: { value: '   ' } })
    await waitFor(() => expect(searchField).toHaveValue('   '))
    await settlePendingWork(database)

    expect(readShownCardTitles('Todo')).toEqual(TODO_TITLES)
    expect(readShownCardTitles('Doing')).toEqual(DOING_TITLES)
    expect(screen.queryByText(/of 10 cards/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument()
  })
})
