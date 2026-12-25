import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type Card, type LanesDatabase } from '../../services/database'

// The due date is part of the editor draft: only "Save" writes it; Cancel throws it away.
// Today is fixed at 2026-03-10 (only Date is faked), so 2026-03-20 shows as "Mar 20".
let databaseName = ''
let database: LanesDatabase

const SEEDED_CARD: Card = {
  id: 'card-1',
  boardId: 'board-1',
  columnId: 'todo',
  title: 'Write report',
  description: '',
  dueDate: null,
  labelIds: [],
  position: 0,
}

async function seedBoard() {
  await database.table('boards').put({ id: 'board-1', name: 'Report board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database
    .table('columns')
    .put({ id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  await database.table('cards').put(SEEDED_CARD)
}

async function openEditor() {
  fireEvent.click(await screen.findByRole('button', { name: 'Write report' }))
  const dialog = await screen.findByRole('dialog', { name: 'Edit card' })
  return { dialog, dueDate: within(dialog).getByLabelText('Due date') }
}

async function closeWith(dialog: HTMLElement, buttonName: 'Save' | 'Cancel') {
  fireEvent.click(within(dialog).getByRole('button', { name: buttonName }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
}

describe('due date in the card editor draft', () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'], shouldAdvanceTime: true })
    vi.setSystemTime(new Date(2026, 2, 10, 12, 0, 0))
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedBoard()
    render(<LanesApp database={database} />)
  })

  afterEach(async () => {
    cleanup()
    vi.useRealTimers()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_2_cancel_discards_a_picked_due_date', async () => {
    const first = await openEditor()
    fireEvent.change(first.dueDate, { target: { value: '2026-03-20' } })
    await closeWith(first.dialog, 'Cancel')

    expect(await database.table('cards').toArray()).toEqual([SEEDED_CARD])
    const reopened = await openEditor()
    expect(reopened.dueDate).toHaveValue('')
  })

  it('test_AC_2_save_writes_the_due_date_and_the_tile_shows_it', async () => {
    const first = await openEditor()
    expect(first.dueDate).toHaveValue('')
    fireEvent.change(first.dueDate, { target: { value: '2026-03-20' } })
    await closeWith(first.dialog, 'Save')

    await waitFor(async () =>
      expect(await database.table('cards').get('card-1')).toEqual({
        ...SEEDED_CARD,
        dueDate: '2026-03-20',
      }),
    )
    const tile = screen.getByRole('button', { name: 'Write report' })
    expect(await within(tile.closest('li') as HTMLElement).findByText('Mar 20')).toBeVisible()
    const reopened = await openEditor()
    expect(reopened.dueDate).toHaveValue('2026-03-20')
    expect(within(reopened.dialog).queryByText('Overdue')).not.toBeInTheDocument()
  })

  it('test_AC_2_clear_due_date_then_save_stores_null', async () => {
    await database.table('cards').put({ ...SEEDED_CARD, dueDate: '2026-03-09' })
    const { dialog, dueDate } = await openEditor()
    expect(dueDate).toHaveValue('2026-03-09')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Clear due date' }))
    expect(dueDate).toHaveValue('')
    await closeWith(dialog, 'Save')

    await waitFor(async () =>
      expect(await database.table('cards').get('card-1')).toEqual(SEEDED_CARD),
    )
    const tile = screen.getByRole('button', { name: 'Write report' })
    expect(tile.closest('li')).not.toHaveTextContent(/Mar \d|Overdue/)
  })
})
