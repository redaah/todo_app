import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type Card, type LanesDatabase } from '../../services/database'

// One card with no checklist items. Adding, ticking and deleting save at once; Cancel does
// not undo them and never touches the card row. Today is fixed at 2026-03-10 (Date only).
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

async function openChecklist() {
  fireEvent.click(await screen.findByRole('button', { name: 'Write report' }))
  const dialog = await screen.findByRole('dialog', { name: 'Edit card' })
  const checklist = within(dialog).getByRole('region', { name: 'Checklist' })
  const itemField = within(checklist).getByRole('textbox', { name: 'Checklist item' })
  const addItem = (text: string) => {
    fireEvent.change(itemField, { target: { value: text } })
    fireEvent.click(within(checklist).getByRole('button', { name: 'Add item' }))
  }
  return { dialog, checklist, itemField, addItem }
}

const readSavedItems = async () =>
  (await database.table('checklistItems').toArray())
    .sort((left, right) => left.position - right.position)
    .map(({ text, done, position }) => ({ text, done, position }))

describe('checklist section of the card editor', () => {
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

  it('test_AC_3_empty_checklist_shows_the_hint_and_no_items_yet', async () => {
    const { checklist, itemField } = await openChecklist()

    expect(within(checklist).getByRole('heading', { name: 'Checklist' })).toBeVisible()
    expect(within(checklist).getByText('Checklist changes save right away.')).toBeVisible()
    expect(within(checklist).getByText('No items yet.', { exact: true })).toBeVisible()
    expect(itemField).toHaveAttribute('placeholder', 'Add an item')
    expect(within(checklist).queryByText(/of \d+ done/)).not.toBeInTheDocument()
  })

  it('test_AC_3_add_item_saves_it_trimmed_at_the_end_clears_and_keeps_focus', async () => {
    const { checklist, itemField, addItem } = await openChecklist()
    addItem('Draft')
    await within(checklist).findByRole('checkbox', { name: 'Draft' })
    addItem('  Send to agency ')

    const added = await within(checklist).findByRole('checkbox', { name: 'Send to agency' })
    expect(added).not.toBeChecked()
    const boxes = within(checklist).getAllByRole('checkbox')
    expect(boxes).toHaveLength(2)
    expect(boxes[0]).toHaveAccessibleName('Draft')
    expect(boxes[1]).toHaveAccessibleName('Send to agency')
    await waitFor(() => expect(itemField).toHaveValue(''))
    expect(itemField).toHaveFocus()
    expect(screen.getByText('Item added.', { exact: true })).toBeInTheDocument()
    expect(within(checklist).getByText('0 of 2 done', { exact: true })).toBeVisible()
    expect(
      within(checklist).getByRole('button', { name: 'Delete item "Send to agency"' }),
    ).toHaveAttribute('title', 'Delete item "Send to agency"')
    expect(await readSavedItems()).toEqual([
      { text: 'Draft', done: false, position: 0 },
      { text: 'Send to agency', done: false, position: 1 },
    ])
  })

  it('test_AC_3_too_long_item_shows_the_error_keeps_the_text_and_saves_nothing', async () => {
    const { checklist, itemField, addItem } = await openChecklist()
    addItem('z'.repeat(201))

    const alert = await within(checklist).findByRole('alert')
    expect(alert).toHaveTextContent('Item must be 1–200 characters')
    expect(itemField).toHaveValue('z'.repeat(201))
    expect(itemField).toHaveAttribute('aria-invalid', 'true')
    expect(itemField).toHaveAccessibleDescription('Item must be 1–200 characters')
    expect(await database.table('checklistItems').count()).toBe(0)

    fireEvent.change(itemField, { target: { value: 'z' } })
    await waitFor(() => expect(within(checklist).queryByRole('alert')).not.toBeInTheDocument())
  })

  it('test_AC_3_ticking_saves_at_once_and_cancel_keeps_items_and_the_card_row', async () => {
    const { dialog, checklist, addItem } = await openChecklist()
    addItem('Draft')
    fireEvent.click(await within(checklist).findByRole('checkbox', { name: 'Draft' }))

    await waitFor(async () =>
      expect(await readSavedItems()).toEqual([{ text: 'Draft', done: true, position: 0 }]),
    )
    expect(within(checklist).getByText('1 of 1 done', { exact: true })).toBeVisible()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await readSavedItems()).toEqual([{ text: 'Draft', done: true, position: 0 }])
    expect(await database.table('cards').toArray()).toEqual([SEEDED_CARD])
    const tile = screen.getByRole('button', { name: 'Write report' })
    expect(within(tile.closest('li') as HTMLElement).getByText('1 / 1')).toBeVisible()
  })
})
