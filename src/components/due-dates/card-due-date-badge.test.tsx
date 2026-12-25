import { cleanup, render, screen, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanesDatabaseProvider, openLanesDatabase, type Card } from '../../services/database'
import type { LanesDatabase } from '../../services/database'
import { BoardDueDatesProvider, CardDueDateBadge } from './index'

// The badge follows the column the tile is drawn in (displayColumnId), not card.columnId, so it
// changes right after a drop, before the database catches up. Today is 2026-03-10; 'done' is last.
let databaseName = ''
let database: LanesDatabase

function lateCard(id: string, columnId: string): Card {
  const fields = { boardId: 'board-1', description: '', labelIds: [], position: 0 }
  return { ...fields, id, columnId, title: id, dueDate: '2026-03-09' }
}

async function seedBoard() {
  await database.table('boards').put({ id: 'board-1', name: 'Badge board', position: 0 })
  await database.table('columns').bulkPut([
    { id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 },
    { id: 'done', boardId: 'board-1', name: 'Done', cardLimit: null, position: 1 },
  ])
}

function renderBadges(cases: { name: string; card: Card; displayColumnId: string }[]) {
  render(
    <LanesDatabaseProvider database={database}>
      <BoardDueDatesProvider boardId="board-1">
        {cases.map(({ name, card, displayColumnId }) => (
          <section key={name} aria-label={name}>
            <CardDueDateBadge card={card} displayColumnId={displayColumnId} />
          </section>
        ))}
      </BoardDueDatesProvider>
    </LanesDatabaseProvider>,
  )
}

const region = (name: string) => screen.getByRole('region', { name })

describe('CardDueDateBadge', () => {
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'], shouldAdvanceTime: true })
    vi.setSystemTime(new Date(2026, 2, 10, 12, 0, 0))
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedBoard()
  })

  afterEach(async () => {
    cleanup()
    vi.useRealTimers()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_2_drawn_in_the_last_column_hides_overdue_even_while_card_columnId_is_not_last', async () => {
    renderBadges([
      { name: 'control', card: lateCard('control', 'todo'), displayColumnId: 'todo' },
      { name: 'dropped', card: lateCard('dropped', 'todo'), displayColumnId: 'done' },
    ])

    // The control shows Overdue, so the provider has loaded the last column.
    expect(await within(region('control')).findByText('Overdue', { exact: true })).toBeVisible()
    expect(within(region('dropped')).getByText('Mar 9', { exact: true })).toBeVisible()
    expect(within(region('dropped')).queryByText('Overdue')).not.toBeInTheDocument()
  })

  it('test_AC_2_drawn_outside_the_last_column_shows_overdue_even_while_card_columnId_is_last', async () => {
    renderBadges([
      { name: 'control', card: lateCard('control', 'done'), displayColumnId: 'done' },
      { name: 'dragged back', card: lateCard('back', 'done'), displayColumnId: 'todo' },
    ])

    const draggedBack = region('dragged back')
    expect(await within(draggedBack).findByText('Overdue', { exact: true })).toBeVisible()
    expect(within(draggedBack).getByText('Mar 9', { exact: true })).toBeVisible()
    expect(within(region('control')).getByText('Mar 9', { exact: true })).toBeVisible()
    expect(within(region('control')).queryByText('Overdue')).not.toBeInTheDocument()
  })
})
