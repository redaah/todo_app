import { act, cleanup, fireEvent, screen, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { openLanesDatabase, type Card, type LanesDatabase } from '../../services/database'

// Test setup only (F5 integration tests): one board 'Filter board' (id 'board-1') written
// straight to a fresh Dexie database, and the filter bar controls found by role and name.
// Card ids are `${columnId}-${n}` (n from 1); cards have no dates, labels or checklist items.
const FILTER_TEST_BOARD_ID = 'board-1'
const CONTENT_TABLES = ['boards', 'columns', 'cards', 'labels', 'checklistItems', 'settings']

export interface FilterTestCard {
  title: string
  description?: string
}

export interface FilterTestColumn {
  id: string
  name: string
  cardLimit?: number | null
  cards: FilterTestCard[]
}

/** A new database with a random name; close it with deleteFilterTestDatabase. */
export async function openFilterTestDatabase(): Promise<LanesDatabase> {
  return openLanesDatabase(`lanes-test-${crypto.randomUUID()}`)
}

/** Unmounts the app first, so no live query is still reading when the database goes. */
export async function deleteFilterTestDatabase(database: LanesDatabase): Promise<void> {
  cleanup()
  const databaseName = database.name
  database.close()
  await Dexie.delete(databaseName)
}

function buildFilterTestCards(columns: FilterTestColumn[], boardId = FILTER_TEST_BOARD_ID): Card[] {
  return columns.flatMap((column) =>
    column.cards.map((card, index) => ({
      id: `${column.id}-${index + 1}`,
      boardId,
      columnId: column.id,
      title: card.title,
      description: card.description ?? '',
      dueDate: null,
      labelIds: [],
      position: index,
    })),
  )
}

/** Writes the board 'Filter board', its columns (in the given order) and cards, and opens it. */
export async function seedFilterTestBoard(
  database: LanesDatabase,
  columns: FilterTestColumn[],
): Promise<void> {
  await seedExtraFilterTestBoard(database, FILTER_TEST_BOARD_ID, 'Filter board', 0, columns)
  await database.table('settings').put({ key: 'openBoardId', value: FILTER_TEST_BOARD_ID })
}

/** Writes one more board (not opened); column ids must differ from the other board's. */
export async function seedExtraFilterTestBoard(
  database: LanesDatabase,
  boardId: string,
  name: string,
  position: number,
  columns: FilterTestColumn[],
): Promise<void> {
  await database.table('boards').put({ id: boardId, name, position })
  await database.table('columns').bulkPut(
    columns.map((column, position) => ({
      id: column.id,
      boardId,
      name: column.name,
      cardLimit: column.cardLimit ?? null,
      position,
    })),
  )
  await database.table('cards').bulkPut(buildFilterTestCards(columns, boardId))
}

/** Every row of every table, keyed by table name (each table in primary-key order). */
export async function readAllRows(database: LanesDatabase): Promise<Record<string, unknown[]>> {
  const rows: Record<string, unknown[]> = {}
  for (const table of CONTENT_TABLES) rows[table] = await database.table(table).toArray()
  return rows
}

/** The filter bar: `<div role="search" aria-label="Filter cards">`. */
async function findFilterBar(): Promise<HTMLElement> {
  return screen.findByRole('search', { name: 'Filter cards' })
}

export async function findSearchField(): Promise<HTMLInputElement> {
  const bar = await findFilterBar()
  return within(bar).getByRole('searchbox', { name: 'Search cards' }) as HTMLInputElement
}

export async function findFilterSelect(name: 'Label' | 'Due'): Promise<HTMLSelectElement> {
  const bar = await findFilterBar()
  return within(bar).getByRole('combobox', { name }) as HTMLSelectElement
}

/** Picks an option by its visible text, whatever its value attribute is. */
export async function pickFilterOption(name: 'Label' | 'Due', optionText: string): Promise<void> {
  const select = await findFilterSelect(name)
  const option = within(select).getByRole('option', { name: optionText }) as HTMLOptionElement
  fireEvent.change(select, { target: { value: option.value } })
}

/**
 * The titles of every card `<li>` in one column's `<ol aria-label="Cards in {name}">`, top to
 * bottom, hidden or not: a filtered-out card must have no `<li>` at all (screen spec). Title rule
 * (F3 screen spec, "Card tile"): the `<li>`'s tile `[role="button"][aria-roledescription="card"]`
 * has `aria-labelledby` pointing at the title span; the title is that span's trimmed text, so
 * label chips (F4) and the meta row (F9) are never read. A `<li>` with no such tile gives ''.
 */
export function readShownCardTitles(columnName: string): string[] {
  const list = screen.getByRole('list', { name: `Cards in ${columnName}`, hidden: true })
  return Array.from(list.querySelectorAll(':scope > li')).map((item) => {
    const tile = item.querySelector('[role="button"][aria-roledescription="card"]')
    const ids = tile?.getAttribute('aria-labelledby')?.split(/\s+/).filter(Boolean) ?? []
    return ids
      .map((id) => item.ownerDocument.getElementById(id)?.textContent ?? '')
      .join(' ')
      .trim()
  })
}

/**
 * Waits until every write already queued on the content tables has finished (a read of a table
 * runs only after earlier writes to it), then lets React render what live queries saw.
 */
export async function settlePendingWork(database: LanesDatabase): Promise<void> {
  await act(async () => {
    for (const table of CONTENT_TABLES) await database.table(table).count()
    for (let round = 0; round < 3; round += 1) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0))
    }
  })
}
