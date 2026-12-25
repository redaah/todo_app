import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'

import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from './lanes-app'
import { openLanesDatabase, type LanesDatabase } from './services/database'

// An empty test database (never seeded): LanesApp must show the no-boards state.
let databaseName = ''
let database: LanesDatabase

describe('LanesApp', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
  })

  afterEach(async () => {
    cleanup()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('shows the product name as the page heading', async () => {
    render(<LanesApp database={database} />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Lanes' })).toBeInTheDocument()
  })

  it('test_AC_6_no_boards_shows_the_empty_state_with_exactly_one_new_board_button', async () => {
    render(<LanesApp database={database} />)

    expect(await screen.findByRole('heading', { level: 2, name: 'No boards yet' })).toBeVisible()
    expect(screen.getByText('Create a board to start planning your work.')).toBeVisible()
    expect(screen.getAllByRole('button', { name: 'New board' })).toHaveLength(1)
    expect(screen.queryByRole('combobox', { name: 'Board' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Rename board' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Delete board' })).not.toBeInTheDocument()
  })

  it('test_AC_6_empty_state_new_board_button_opens_the_new_board_dialog', async () => {
    render(<LanesApp database={database} />)

    fireEvent.click(await screen.findByRole('button', { name: 'New board' }))

    const dialog = await screen.findByRole('dialog', { name: 'New board' })
    expect(within(dialog).getByLabelText('Board name')).toHaveFocus()
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: 'Create board' })).toBeVisible()
  })

  it('test_AC_2_a_failed_board_write_shows_couldnt_save_and_adds_no_board', async () => {
    database.table('boards').hook('creating', () => {
      throw new Error('Simulated storage failure')
    })
    render(<LanesApp database={database} />)

    fireEvent.click(await screen.findByRole('button', { name: 'New board' }))
    const dialog = await screen.findByRole('dialog', { name: 'New board' })
    fireEvent.change(within(dialog).getByLabelText('Board name'), { target: { value: 'Q3 plan' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create board' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent("Couldn't save. Try again.")
    expect(screen.getByRole('dialog', { name: 'New board' })).toBeVisible()
    expect(await database.table('boards').count()).toBe(0)
  })
})
