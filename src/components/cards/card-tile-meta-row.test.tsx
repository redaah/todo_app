import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type LanesDatabase } from '../../services/database'

// Today is 2026-03-10 (only Date is faked). Columns 'To do' and 'Done' (last). The tile meta row
// shows the short due date, an 'Overdue' badge (not in the last column) and "{done} / {total}".
let databaseName = ''
let database: LanesDatabase

function card(
  id: string,
  columnId: string,
  title: string,
  dueDate: string | null,
  position: number,
) {
  return {
    id,
    boardId: 'board-1',
    columnId,
    title,
    description: '',
    dueDate,
    labelIds: [],
    position,
  }
}
function item(id: string, cardId: string, done: boolean, position: number) {
  return { id, cardId, text: id, done, position }
}

async function seedBoard() {
  await database.table('boards').put({ id: 'board-1', name: 'Meta board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database.table('columns').bulkPut([
    { id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 },
    { id: 'done', boardId: 'board-1', name: 'Done', cardLimit: null, position: 1 },
  ])
  await database
    .table('cards')
    .bulkPut([
      card('late', 'todo', 'Late report', '2026-03-09', 0),
      card('today', 'todo', 'Due today', '2026-03-10', 1),
      card('next', 'todo', 'Next year', '2027-03-09', 2),
      card('plain', 'todo', 'Plain card', null, 3),
      card('shipped', 'done', 'Shipped', '2026-03-09', 0),
    ])
  await database
    .table('checklistItems')
    .bulkPut([
      item('draft', 'late', true, 0),
      item('review', 'late', false, 1),
      item('send', 'late', false, 2),
      item('a', 'shipped', true, 0),
      item('b', 'shipped', true, 1),
    ])
}

async function findTile(columnName: string, title: string) {
  const list = await screen.findByRole('list', { name: `Cards in ${columnName}` })
  const tile = await within(list).findByRole('button', { name: title })
  return { tile, item: tile.closest('li') as HTMLElement }
}

/** 'Overdue' badges inside the card lists only: F5's 'Due' filter has an "Overdue" option. */
function findOverdueBadgesInCardLists() {
  return screen
    .getAllByRole('list', { name: /^Cards in / })
    .flatMap((list) => within(list).queryAllByText('Overdue', { exact: true }))
}

describe('card tile meta row', () => {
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

  it('test_AC_2_due_yesterday_outside_the_last_column_shows_the_date_and_one_overdue_badge', async () => {
    const { item } = await findTile('To do', 'Late report')

    expect(await within(item).findByText('Mar 9', { exact: true })).toBeVisible()
    expect(within(item).getByText('Overdue', { exact: true })).toBeVisible()
    expect(within(item).getAllByText('Overdue')).toHaveLength(1)
    expect(within(item).getByText('1 / 3', { exact: true })).toBeVisible()
  })

  it('test_AC_2_tile_description_reads_due_overdue_then_checklist_in_order', async () => {
    const { tile } = await findTile('To do', 'Late report')

    await within(tile.closest('li') as HTMLElement).findByText('Overdue', { exact: true })
    expect(tile).toHaveAccessibleName('Late report')
    expect(tile).toHaveAccessibleDescription(
      expect.stringMatching(/Due March 9, 2026\.\s+Overdue\s+Checklist: 1 of 3 done\./),
    )
  })

  it('test_AC_2_due_yesterday_in_the_last_column_shows_the_date_without_overdue', async () => {
    const { tile, item } = await findTile('Done', 'Shipped')

    expect(await within(item).findByText('Mar 9', { exact: true })).toBeVisible()
    expect(within(item).getByText('2 / 2', { exact: true })).toBeVisible()
    expect(within(item).queryByText('Overdue')).not.toBeInTheDocument()
    expect(tile).not.toHaveAccessibleDescription(expect.stringContaining('Overdue'))
  })

  it('test_AC_2_due_today_and_next_year_are_not_overdue_and_only_one_badge_shows', async () => {
    const today = (await findTile('To do', 'Due today')).item
    const nextYear = (await findTile('To do', 'Next year')).item

    expect(await within(today).findByText('Mar 10', { exact: true })).toBeVisible()
    expect(within(nextYear).getByText('Mar 9, 2027', { exact: true })).toBeVisible()
    expect(within(today).queryByText('Overdue')).not.toBeInTheDocument()
    expect(within(nextYear).queryByText('Overdue')).not.toBeInTheDocument()
    expect(findOverdueBadgesInCardLists()).toHaveLength(1)
  })

  it('test_AC_4_a_card_with_no_date_and_no_items_has_no_meta_text', async () => {
    await waitFor(() => expect(findOverdueBadgesInCardLists()).not.toHaveLength(0))
    const { tile, item } = await findTile('To do', 'Plain card')

    expect(item).not.toHaveTextContent(/\d+ \/ \d+/)
    expect(item).not.toHaveTextContent(/Mar \d/)
    expect(tile).not.toHaveAccessibleDescription(expect.stringMatching(/Due |Checklist:/))
  })
})
