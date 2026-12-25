import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type Card, type LanesDatabase } from '../../services/database'

// A save whose card write fails: "Couldn't save. Try again." shows, the editor stays open with
// the edits kept, and the stored card is unchanged. Every Dexie write hook on 'cards' throws, so
// the failure happens whichever write call the save uses (put, update, modify, delete + add).
let databaseName = ''
let database: LanesDatabase

const SEEDED_CARD: Card = {
  id: 'card-1',
  boardId: 'board-1',
  columnId: 'todo',
  title: 'Draft blog post',
  description: 'Old notes',
  dueDate: null,
  labelIds: [],
  position: 0,
}

async function seedBoard() {
  await database.table('boards').put({ id: 'board-1', name: 'Save board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database
    .table('columns')
    .put({ id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  await database.table('cards').put(SEEDED_CARD)
}

function makeCardWritesFail() {
  const attempts = { count: 0 }
  const refuse = () => {
    attempts.count += 1
    throw new Error('Simulated storage failure')
  }
  database.table('cards').hook('creating', refuse)
  database.table('cards').hook('updating', refuse)
  database.table('cards').hook('deleting', refuse)
  return attempts
}

describe('card editor save failure', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedBoard()
    render(<LanesApp database={database} />)
  })

  afterEach(async () => {
    cleanup()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_1_a_failed_save_says_couldnt_save_keeps_the_editor_and_edits_and_writes_nothing', async () => {
    fireEvent.click(await screen.findByRole('button', { name: 'Draft blog post' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit card' })
    const titleField = within(dialog).getByRole('textbox', { name: 'Title' })
    const descriptionField = within(dialog).getByRole('textbox', { name: 'Description' })
    fireEvent.change(titleField, { target: { value: 'Publish blog post' } })
    fireEvent.change(descriptionField, { target: { value: 'New notes' } })
    const attempts = makeCardWritesFail()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    expect(await screen.findByText("Couldn't save. Try again.", { exact: true })).toBeVisible()
    expect(attempts.count).toBeGreaterThan(0)
    const saveButton = within(dialog).getByRole('button', { name: 'Save' })
    await waitFor(() => expect(saveButton).toBeEnabled())
    expect(screen.getByRole('dialog', { name: 'Edit card' })).toBeVisible()
    expect(titleField).toHaveValue('Publish blog post')
    expect(descriptionField).toHaveValue('New notes')
    expect(await database.table('cards').toArray()).toEqual([SEEDED_CARD])
    const list = screen.getByRole('list', { name: 'Cards in To do' })
    expect(within(list).getByRole('button', { name: 'Draft blog post' })).toBeInTheDocument()
    expect(screen.queryByText('Card saved.', { exact: true })).not.toBeInTheDocument()
  })
})
