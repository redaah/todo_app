import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type LanesDatabase } from '../../services/database'

// Card 'Write report' has Draft (ticked, 0) and Review (not ticked, 1): the tile shows '1 / 2'.
// Checklist changes save at once (no Save click). Today is fixed at 2026-03-10 (only Date is
// faked, so Dexie and React Testing Library keep real timers); the card has no due date.
let databaseName = ''
let database: LanesDatabase

async function seedCardWithTwoItems() {
  await database.table('boards').put({ id: 'board-1', name: 'Report board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database
    .table('columns')
    .put({ id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  await database.table('cards').put({
    id: 'card-1',
    boardId: 'board-1',
    columnId: 'todo',
    title: 'Write report',
    description: '',
    dueDate: null,
    labelIds: [],
    position: 0,
  })
  await database.table('checklistItems').bulkPut([
    { id: 'item-draft', cardId: 'card-1', text: 'Draft', done: true, position: 0 },
    { id: 'item-review', cardId: 'card-1', text: 'Review', done: false, position: 1 },
  ])
}

/** The tile's list item in 'To do' (the meta row sits inside it). */
async function findTileItem() {
  const list = await screen.findByRole('list', { name: 'Cards in To do' })
  const tile = await within(list).findByRole('button', { name: 'Write report' })
  return tile.closest('li') as HTMLElement
}

const countSavedItems = () =>
  database.table('checklistItems').where('cardId').equals('card-1').count()

describe('deleting checklist items updates the tile progress', () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'], shouldAdvanceTime: true })
    vi.setSystemTime(new Date(2026, 2, 10, 12, 0, 0))
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedCardWithTwoItems()
  })

  afterEach(async () => {
    cleanup()
    vi.useRealTimers()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_4_blank_item_refused_then_deletes_show_0_of_1_then_nothing_and_db_is_empty', async () => {
    const { unmount } = render(<LanesApp database={database} />)
    expect(await within(await findTileItem()).findByText('1 / 2', { exact: true })).toBeVisible()
    fireEvent.click(await screen.findByRole('button', { name: 'Write report' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit card' })
    const checklist = within(dialog).getByRole('region', { name: 'Checklist' })
    const itemField = within(checklist).getByRole('textbox', { name: 'Checklist item' })

    fireEvent.change(itemField, { target: { value: '   ' } })
    fireEvent.click(within(checklist).getByRole('button', { name: 'Add item' }))

    expect(await within(checklist).findByRole('alert')).toHaveTextContent(
      'Item must be 1–200 characters',
    )
    expect(itemField).toHaveValue('   ')
    expect(itemField).toHaveAttribute('aria-invalid', 'true')
    expect(within(checklist).getAllByRole('checkbox')).toHaveLength(2)
    expect(within(await findTileItem()).getByText('1 / 2', { exact: true })).toBeVisible()
    expect(await countSavedItems()).toBe(2)

    fireEvent.click(within(checklist).getByRole('button', { name: 'Delete item "Draft"' }))

    expect(await within(await findTileItem()).findByText('0 / 1', { exact: true })).toBeVisible()
    expect(within(checklist).queryByRole('checkbox', { name: 'Draft' })).not.toBeInTheDocument()
    const review = within(checklist).getByRole('checkbox', { name: 'Review' })
    await waitFor(() => expect(review).toHaveFocus())
    expect(screen.getByText('Item deleted.', { exact: true })).toBeInTheDocument()
    expect(await database.table('checklistItems').toArray()).toEqual([
      { id: 'item-review', cardId: 'card-1', text: 'Review', done: false, position: 0 },
    ])

    fireEvent.click(within(checklist).getByRole('button', { name: 'Delete item "Review"' }))

    await waitFor(() => expect(within(checklist).queryAllByRole('checkbox')).toHaveLength(0))
    const tileItem = await findTileItem()
    await waitFor(() => expect(tileItem).not.toHaveTextContent(/\d+ \/ \d+/))
    expect(within(tileItem).queryByText('0 / 0')).not.toBeInTheDocument()
    await waitFor(() => expect(itemField).toHaveFocus())
    expect(within(checklist).getByText('No items yet.', { exact: true })).toBeVisible()

    unmount()
    render(<LanesApp database={database} />)

    const remountedTile = await findTileItem()
    expect(remountedTile).toHaveTextContent('Write report')
    expect(remountedTile).not.toHaveTextContent(/\d+ \/ \d+/)
    expect(await countSavedItems()).toBe(0)
  })
})
