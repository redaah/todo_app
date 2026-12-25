import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type Card, type LanesDatabase } from '../../services/database'

// Enter in 'Due date' or in 'Checklist item' never saves the card: the editor stays open, the
// card row is unchanged and "Card saved." is not announced. Today is fixed at 2026-03-10.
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

/** Enter as a browser does it: keydown, then (unless the code cancelled it) the implicit
 *  submit of the field's form. No user-event package, so the default action is done by hand. */
function pressEnterWithImplicitSubmit(field: HTMLElement) {
  const notCancelled = fireEvent.keyDown(field, { key: 'Enter', code: 'Enter' })
  if (notCancelled) (field as HTMLInputElement).form?.requestSubmit()
}

async function openEditor() {
  fireEvent.click(await screen.findByRole('button', { name: 'Write report' }))
  const dialog = await screen.findByRole('dialog', { name: 'Edit card' })
  fireEvent.change(within(dialog).getByRole('textbox', { name: 'Title' }), {
    target: { value: 'Unsaved title' },
  })
  return dialog
}

/** Lets every pending IndexedDB request and React update run: each round yields one macrotask,
 *  and a Dexie write needs only a few. No long sleep; a late save would land before we read. */
async function settlePendingWork(rounds = 25) {
  for (let round = 0; round < rounds; round += 1) {
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)))
  }
}

/** Proves no card save happened: first a later checklist write is saved (a settle point the
 *  app's own writes queue in front of), then pending work is drained, then the row is read. */
async function expectCardNotSaved(dialog: HTMLElement) {
  const checklist = within(dialog).getByRole('region', { name: 'Checklist' })
  const before = await database.table('checklistItems').count()
  fireEvent.change(within(checklist).getByRole('textbox', { name: 'Checklist item' }), {
    target: { value: 'Settle point' },
  })
  fireEvent.click(within(checklist).getByRole('button', { name: 'Add item' }))
  await waitFor(async () => expect(await database.table('checklistItems').count()).toBe(before + 1))
  await settlePendingWork()
  const saveButton = within(dialog).getByRole('button', { name: 'Save' })
  expect(saveButton).not.toHaveAttribute('aria-busy', 'true')
  expect(screen.getByRole('dialog', { name: 'Edit card' })).toBeVisible()
  expect(await database.table('cards').get('card-1')).toEqual(SEEDED_CARD)
  expect(screen.queryByText('Card saved.', { exact: true })).not.toBeInTheDocument()
}

describe('Enter inside the F9 editor fields', () => {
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

  it('test_AC_2_enter_in_due_date_keeps_the_editor_open_and_saves_nothing', async () => {
    const dialog = await openEditor()
    const dueDate = within(dialog).getByLabelText('Due date')
    fireEvent.change(dueDate, { target: { value: '2026-03-20' } })

    pressEnterWithImplicitSubmit(dueDate)

    await expectCardNotSaved(dialog)
    expect(dueDate).toHaveValue('2026-03-20')
  })

  it('test_AC_3_enter_in_checklist_item_adds_the_item_and_saves_nothing_else', async () => {
    const dialog = await openEditor()
    const checklist = within(dialog).getByRole('region', { name: 'Checklist' })
    const itemField = within(checklist).getByRole('textbox', { name: 'Checklist item' })
    fireEvent.change(itemField, { target: { value: 'Draft' } })

    pressEnterWithImplicitSubmit(itemField)

    expect(await within(checklist).findByRole('checkbox', { name: 'Draft' })).not.toBeChecked()
    await waitFor(() => expect(itemField).toHaveValue(''))
    await expectCardNotSaved(dialog)
    const saved = await database.table('checklistItems').toArray()
    expect(saved.map(({ text }) => text).sort()).toEqual(['Draft', 'Settle point'])
  })
})
