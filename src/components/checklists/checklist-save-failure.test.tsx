import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type LanesDatabase } from '../../services/database'

// When a checklist write fails, the change is undone on screen and an alert under the list says
// "Couldn't save. Try again."; the next checklist action that works clears it. The failure is a
// Dexie hook that throws, so the database refuses the write the way a full disk would.
const SAVE_FAILED_MESSAGE = "Couldn't save. Try again."
let databaseName = ''
let database: LanesDatabase

function refuseWrite(): never {
  throw new Error('Disk full')
}

async function seedBoard(items: { id: string; text: string; done: boolean; position: number }[]) {
  await database.table('boards').put({ id: 'board-1', name: 'Report board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database
    .table('columns')
    .put({ id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  const card = { id: 'card-1', boardId: 'board-1', columnId: 'todo', title: 'Write report' }
  await database
    .table('cards')
    .put({ ...card, description: '', dueDate: null, labelIds: [], position: 0 })
  await database.table('checklistItems').bulkPut(items.map((row) => ({ ...row, cardId: 'card-1' })))
}

async function openChecklist() {
  render(<LanesApp database={database} />)
  fireEvent.click(await screen.findByRole('button', { name: 'Write report' }))
  const dialog = await screen.findByRole('dialog', { name: 'Edit card' })
  const checklist = within(dialog).getByRole('region', { name: 'Checklist' })
  const addItem = (text: string) => {
    const field = within(checklist).getByRole('textbox', { name: 'Checklist item' })
    fireEvent.change(field, { target: { value: text } })
    fireEvent.click(within(checklist).getByRole('button', { name: 'Add item' }))
  }
  return { checklist, addItem }
}

describe('checklist write failure', () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'], shouldAdvanceTime: true })
    vi.setSystemTime(new Date(2026, 2, 10, 12, 0, 0))
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
  })

  afterEach(async () => {
    cleanup()
    vi.useRealTimers()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_3_a_failed_add_shows_the_alert_adds_nothing_and_the_next_add_clears_it', async () => {
    await seedBoard([])
    const { checklist, addItem } = await openChecklist()
    database.table('checklistItems').hook('creating', refuseWrite)

    addItem('Draft')

    expect(await within(checklist).findByRole('alert')).toHaveTextContent(SAVE_FAILED_MESSAGE)
    expect(within(checklist).queryByRole('checkbox')).not.toBeInTheDocument()
    expect(within(checklist).getByText('No items yet.', { exact: true })).toBeVisible()
    expect(await database.table('checklistItems').count()).toBe(0)

    database.table('checklistItems').hook('creating').unsubscribe(refuseWrite)
    addItem('Review')

    expect(await within(checklist).findByRole('checkbox', { name: 'Review' })).not.toBeChecked()
    await waitFor(() => expect(within(checklist).queryByText(SAVE_FAILED_MESSAGE)).toBeNull())
    const saved = await database.table('checklistItems').toArray()
    expect(saved.map(({ text, position }) => ({ text, position }))).toEqual([
      { text: 'Review', position: 0 },
    ])
  })

  it('test_AC_3_a_failed_tick_unticks_on_screen_and_shows_the_alert', async () => {
    await seedBoard([{ id: 'i-draft', text: 'Draft', done: false, position: 0 }])
    const { checklist } = await openChecklist()
    const draft = await within(checklist).findByRole('checkbox', { name: 'Draft' })
    database.table('checklistItems').hook('updating', refuseWrite)

    fireEvent.click(draft)

    expect(await within(checklist).findByRole('alert')).toHaveTextContent(SAVE_FAILED_MESSAGE)
    await waitFor(() => expect(draft).not.toBeChecked())
    expect(within(checklist).getByText('0 of 1 done', { exact: true })).toBeVisible()
    expect((await database.table('checklistItems').get('i-draft')).done).toBe(false)

    database.table('checklistItems').hook('updating').unsubscribe(refuseWrite)
    fireEvent.click(draft)

    await waitFor(() => expect(draft).toBeChecked())
    await waitFor(() => expect(within(checklist).queryByText(SAVE_FAILED_MESSAGE)).toBeNull())
    expect((await database.table('checklistItems').get('i-draft')).done).toBe(true)
  })
})
