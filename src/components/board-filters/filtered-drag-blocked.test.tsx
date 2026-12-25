import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import type { LanesDatabase } from '../../services/database'
import {
  deleteFilterTestDatabase,
  findSearchField,
  openFilterTestDatabase,
  readAllRows,
  readShownCardTitles,
  seedFilterTestBoard,
  settlePendingWork,
} from './board-filter-test-board'

// 'Todo' (3 cards) and 'Done' (2). The search 'task' matches all 5 cards, so a filter is active
// while every card still shows. jsdom PointerEvents carry clientX, and dnd-kit's pointer and
// keyboard pickups work with fireEvent (the two unfiltered checks prove it), so "aria-pressed is
// never 'true'" really means "not lifted". Each check runs after settleGesture, and the guard
// test sees a lift after that same settle, so a late lift would fail. The click after pointerup
// is the one a browser sends. No card has a date, so the real clock does not matter here.
const TODO_TITLES = ['Alpha task', 'Beta task', 'Gamma task']
const DONE_TITLES = ['Delta task', 'Epsilon task']
const HINT = 'Clear filters to move cards'
const POINTER = { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientY: 10 }
let database: LanesDatabase

/** The card's tile inside the card lists (accessible name = the title). */
function findTile(title: string): HTMLElement {
  const tiles = screen
    .getAllByRole('list', { name: /^Cards in / })
    .flatMap((list) => within(list).queryAllByRole('button', { name: title }))
  expect(tiles).toHaveLength(1)
  return tiles[0]
}

async function renderBoard(searchText: string | null) {
  await seedFilterTestBoard(database, [
    { id: 'todo', name: 'Todo', cards: TODO_TITLES.map((title) => ({ title })) },
    { id: 'done', name: 'Done', cards: DONE_TITLES.map((title) => ({ title })) },
  ])
  render(<LanesApp database={database} />)
  await waitFor(() => expect(readShownCardTitles('Done')).toEqual(DONE_TITLES))
  if (searchText !== null) {
    fireEvent.change(await findSearchField(), { target: { value: searchText } })
    await screen.findByText('5 of 5 cards', { exact: true })
  }
  return readAllRows(database)
}

/** Lets timers, animation frames and React updates started by a gesture run (about 100ms). */
async function settleGesture() {
  await act(async () => {
    for (let round = 0; round < 6; round += 1) await new Promise((done) => setTimeout(done, 16))
  })
}

async function tryKeyboardMove(tile: HTMLElement) {
  tile.focus()
  for (const code of ['Space', 'ArrowDown', 'ArrowRight', 'Space']) {
    fireEvent.keyDown(tile, { key: code === 'Space' ? ' ' : code, code })
    await settleGesture()
    expect(tile).not.toHaveAttribute('aria-pressed', 'true')
  }
}

async function tryPointerMove(tile: HTMLElement) {
  fireEvent.pointerDown(tile, { ...POINTER, clientX: 10 })
  fireEvent.pointerMove(tile, { ...POINTER, clientX: 30 })
  await settleGesture()
  expect(tile).not.toHaveAttribute('aria-pressed', 'true')
  fireEvent.pointerUp(tile, { ...POINTER, buttons: 0, clientX: 30 })
  fireEvent.click(tile, { clientX: 30, clientY: 10 })
  await settleGesture()
  expect(tile).not.toHaveAttribute('aria-pressed', 'true')
}

async function expectNothingMovedAndOneHint(rowsBefore: Record<string, unknown[]>) {
  expect(await screen.findAllByText(HINT, { exact: true })).toHaveLength(1)
  expect(screen.getByText(HINT, { exact: true }).closest('[role="status"]')).not.toBeNull()
  await settlePendingWork(database)
  expect(readShownCardTitles('Todo')).toEqual(TODO_TITLES)
  expect(readShownCardTitles('Done')).toEqual(DONE_TITLES)
  expect(await readAllRows(database)).toEqual(rowsBefore)
}

describe('dragging cards while a filter is active', () => {
  beforeEach(async () => {
    database = await openFilterTestDatabase()
  })

  afterEach(async () => {
    await deleteFilterTestDatabase(database)
  })

  it('test_AC_5_guard_without_a_filter_space_and_a_20px_pointer_move_do_lift_a_card', async () => {
    await renderBoard(null)
    const keyboardTile = findTile('Beta task')
    keyboardTile.focus()
    fireEvent.keyDown(keyboardTile, { key: ' ', code: 'Space' })
    await settleGesture()
    expect(keyboardTile).toHaveAttribute('aria-pressed', 'true')
    fireEvent.keyDown(keyboardTile, { key: 'Escape', code: 'Escape' })
    await waitFor(() => expect(keyboardTile).not.toHaveAttribute('aria-pressed', 'true'))

    const pointerTile = findTile('Delta task')
    fireEvent.pointerDown(pointerTile, { ...POINTER, clientX: 10 })
    fireEvent.pointerMove(pointerTile, { ...POINTER, clientX: 30 })
    await settleGesture()
    expect(pointerTile).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText(HINT)).not.toBeInTheDocument()
  })

  it('test_AC_5_keyboard_try_does_not_lift_or_move_the_card_and_shows_the_hint', async () => {
    const rowsBefore = await renderBoard('task')
    expect(screen.queryByText(HINT)).not.toBeInTheDocument()

    await tryKeyboardMove(findTile('Alpha task'))

    await expectNothingMovedAndOneHint(rowsBefore)
  })

  it('test_AC_5_mouse_try_does_not_lift_or_move_the_card_shows_the_hint_and_opens_no_editor', async () => {
    const rowsBefore = await renderBoard('task')

    await tryPointerMove(findTile('Beta task'))

    await expectNothingMovedAndOneHint(rowsBefore)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('test_AC_5_repeated_tries_keep_one_hint_and_clear_filters_removes_it', async () => {
    const rowsBefore = await renderBoard('task')
    await tryKeyboardMove(findTile('Gamma task'))
    await tryPointerMove(findTile('Delta task'))
    await expectNothingMovedAndOneHint(rowsBefore)

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    await waitFor(() => expect(screen.queryByText(HINT)).not.toBeInTheDocument())
  })

  it('test_AC_5_a_plain_click_on_a_filtered_tile_still_opens_the_editor', async () => {
    await renderBoard('task')

    fireEvent.click(findTile('Epsilon task'))

    expect(await screen.findByRole('dialog', { name: 'Edit card' })).toBeVisible()
  })
})
