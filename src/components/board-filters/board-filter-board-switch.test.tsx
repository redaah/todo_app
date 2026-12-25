import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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
  seedExtraFilterTestBoard,
  seedFilterTestBoard,
} from './board-filter-test-board'

// Board A 'Filter board' (open): 'Todo' with 'Write intro' (label 'Urgent') and 'Pick fonts'.
// Board B 'Second board': 'Ideas' with 'Book room' and 'Order snacks', label 'Later'.
// The filter lives per open board in React only, so switching boards drops it (design).
// No card has a date, so the real clock does not matter here.
const BOARD_A_TITLES = ['Write intro', 'Pick fonts']
const BOARD_B_TITLES = ['Book room', 'Order snacks']
let database: LanesDatabase

async function seedTwoBoards() {
  await seedFilterTestBoard(database, [
    { id: 'todo', name: 'Todo', cards: BOARD_A_TITLES.map((title) => ({ title })) },
  ])
  await seedExtraFilterTestBoard(database, 'board-2', 'Second board', 1, [
    { id: 'ideas', name: 'Ideas', cards: BOARD_B_TITLES.map((title) => ({ title })) },
  ])
  await database.table('labels').bulkPut([
    { id: 'label-urgent', boardId: 'board-1', name: 'Urgent', colour: 'red' },
    { id: 'label-later', boardId: 'board-2', name: 'Later', colour: 'blue' },
  ])
  await database.table('cards').update('todo-1', { labelIds: ['label-urgent'] })
}

async function switchToBoard(boardName: string) {
  const switcher = screen.getByRole('combobox', { name: 'Board' })
  const option = within(switcher).getByRole('option', { name: boardName }) as HTMLOptionElement
  fireEvent.change(switcher, { target: { value: option.value } })
  await screen.findByRole('heading', { level: 2, name: boardName })
}

async function expectNoFilter(columnName: string, titles: string[]) {
  await waitFor(() => expect(readShownCardTitles(columnName)).toEqual(titles))
  expect(await findSearchField()).toHaveValue('')
  expect(await findFilterSelect('Label')).toHaveDisplayValue('All labels')
  expect(await findFilterSelect('Due')).toHaveDisplayValue('Any due date')
  expect(screen.queryByText(/^\d+ of \d+ cards$/)).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument()
}

describe('switching boards', () => {
  beforeEach(async () => {
    database = await openFilterTestDatabase()
    await seedTwoBoards()
    render(<LanesApp database={database} />)
    await waitFor(() => expect(readShownCardTitles('Todo')).toEqual(BOARD_A_TITLES))
  })

  afterEach(async () => {
    await deleteFilterTestDatabase(database)
  })

  it('test_AC_4_switching_to_another_board_and_back_clears_text_label_and_due', async () => {
    fireEvent.change(await findSearchField(), { target: { value: 'intro' } })
    await pickFilterOption('Label', 'Urgent')
    await pickFilterOption('Due', 'No date')
    expect(await screen.findByText('1 of 2 cards', { exact: true })).toBeVisible()
    expect(readShownCardTitles('Todo')).toEqual(['Write intro'])

    await switchToBoard('Second board')
    await expectNoFilter('Ideas', BOARD_B_TITLES)

    await switchToBoard('Filter board')
    await expectNoFilter('Todo', BOARD_A_TITLES)
  })
})
