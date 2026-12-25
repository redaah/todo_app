import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import type { LanesDatabase } from '../../services/database'
import {
  deleteFilterTestDatabase,
  findFilterSelect,
  findSearchField,
  openFilterTestDatabase,
  pickFilterOption,
  readShownCardTitles,
  seedFilterTestBoard,
} from './board-filter-test-board'

// 3 cards in 'Todo' (2) and 'Done' (1); none mentions 'zzz', none has a date (so none is
// overdue) and the board has no labels (so the 'Label' select is not drawn).
let database: LanesDatabase

async function renderSeededBoard() {
  await seedFilterTestBoard(database, [
    { id: 'todo', name: 'Todo', cards: [{ title: 'Write intro' }, { title: 'Pick fonts' }] },
    { id: 'done', name: 'Done', cards: [{ title: 'Book room' }] },
  ])
  render(<LanesApp database={database} />)
  await waitFor(() => expect(readShownCardTitles('Done')).toEqual(['Book room']))
}

async function expectNoCardsMatchForTheBoard() {
  expect(await screen.findAllByText('No cards match', { exact: true })).toHaveLength(1)
  expect(
    screen.getByText('Try other words, another label or another due date.', { exact: true }),
  ).toBeVisible()
  expect(screen.getByText('0 of 3 cards', { exact: true })).toBeVisible()
  expect(screen.getByRole('heading', { level: 3, name: 'Todo' })).toBeVisible()
  expect(screen.getByRole('heading', { level: 3, name: 'Done' })).toBeVisible()
  expect(readShownCardTitles('Todo')).toEqual([])
  expect(readShownCardTitles('Done')).toEqual([])
  expect(screen.queryByText('No cards yet')).not.toBeInTheDocument()
}

describe('a filter that matches no card', () => {
  beforeEach(async () => {
    database = await openFilterTestDatabase()
    await renderSeededBoard()
  })

  afterEach(async () => {
    await deleteFilterTestDatabase(database)
  })

  it('test_AC_3_search_zzz_shows_no_cards_match_once_with_0_of_3_cards_and_both_headers', async () => {
    fireEvent.change(await findSearchField(), { target: { value: 'zzz' } })

    await expectNoCardsMatchForTheBoard()
    expect(screen.queryByRole('combobox', { name: 'Label' })).not.toBeInTheDocument()
  })

  it('test_AC_3_after_clearing_zzz_picking_overdue_shows_the_same_no_match_state', async () => {
    const searchField = await findSearchField()
    fireEvent.change(searchField, { target: { value: 'zzz' } })
    await expectNoCardsMatchForTheBoard()
    fireEvent.change(searchField, { target: { value: '' } })
    await waitFor(() => expect(readShownCardTitles('Todo')).toEqual(['Write intro', 'Pick fonts']))
    expect(screen.queryByText('No cards match')).not.toBeInTheDocument()

    await pickFilterOption('Due', 'Overdue')

    expect(await findFilterSelect('Due')).toHaveDisplayValue('Overdue')
    await expectNoCardsMatchForTheBoard()
  })

  it('test_AC_3_escape_in_the_search_field_clears_only_the_text', async () => {
    await pickFilterOption('Due', 'No date')
    const searchField = await findSearchField()
    fireEvent.change(searchField, { target: { value: 'zzz' } })
    await screen.findByText('No cards match', { exact: true })

    fireEvent.keyDown(searchField, { key: 'Escape', code: 'Escape' })

    await waitFor(() => expect(searchField).toHaveValue(''))
    expect(await findFilterSelect('Due')).toHaveDisplayValue('No date')
    expect(await screen.findByText('3 of 3 cards', { exact: true })).toBeVisible()
    expect(screen.queryByText('No cards match')).not.toBeInTheDocument()
  })

  it('test_AC_3_clear_filters_resets_text_and_due_shows_every_card_and_focuses_search', async () => {
    const searchField = await findSearchField()
    fireEvent.change(searchField, { target: { value: 'zzz' } })
    await pickFilterOption('Due', 'Overdue')
    await expectNoCardsMatchForTheBoard()

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    await waitFor(() => expect(readShownCardTitles('Todo')).toEqual(['Write intro', 'Pick fonts']))
    expect(readShownCardTitles('Done')).toEqual(['Book room'])
    expect(searchField).toHaveValue('')
    expect(await findFilterSelect('Due')).toHaveDisplayValue('Any due date')
    expect(screen.queryByText(/of 3 cards/)).not.toBeInTheDocument()
    expect(screen.queryByText('No cards match')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument()
    const announcement = await screen.findByText('Filters cleared.', { exact: true })
    expect(announcement.closest('[role="status"]')).not.toBeNull()
    await waitFor(() => expect(searchField).toHaveFocus())
  })
})
