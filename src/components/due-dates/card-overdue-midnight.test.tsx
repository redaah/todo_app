import { cleanup, render, screen, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type LanesDatabase } from '../../services/database'

// A card due 2026-03-09 in 'To do' (not the last column). The page opens at 23:59:58 local on
// 2026-03-09: not overdue yet. Only Date is faked and it moves with real time (Dexie keeps real
// timers), so the app's midnight timer fires about 3 s later and 'Overdue' appears with no reload.
let databaseName = ''
let database: LanesDatabase

async function seedBoard() {
  await database.table('boards').put({ id: 'board-1', name: 'Midnight board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database.table('columns').bulkPut([
    { id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 },
    { id: 'done', boardId: 'board-1', name: 'Done', cardLimit: null, position: 1 },
  ])
  await database.table('cards').put({
    id: 'card-1',
    boardId: 'board-1',
    columnId: 'todo',
    title: 'Write report',
    description: '',
    dueDate: '2026-03-09',
    labelIds: [],
    position: 0,
  })
}

describe('overdue badge at local midnight', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedBoard()
    vi.useFakeTimers({ toFake: ['Date'], shouldAdvanceTime: true })
    vi.setSystemTime(new Date(2026, 2, 9, 23, 59, 58))
  })

  afterEach(async () => {
    cleanup()
    vi.useRealTimers()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_2_a_card_due_today_turns_overdue_after_local_midnight_without_a_reload', async () => {
    render(<LanesApp database={database} />)
    const tile = await screen.findByRole('button', { name: 'Write report' })
    const tileItem = tile.closest('li') as HTMLElement
    expect(await within(tileItem).findByText('Mar 9', { exact: true })).toBeVisible()
    expect(within(tileItem).queryByText('Overdue')).not.toBeInTheDocument()
    // Guard: the check above ran before midnight; if the machine was too slow, fail plainly.
    expect(new Date().getDate()).toBe(9)

    const badge = await within(tileItem).findByText('Overdue', { exact: true }, { timeout: 6_000 })
    expect(badge).toBeVisible()
    expect(new Date().getDate()).toBe(10)
  }, 15_000)
})
