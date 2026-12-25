import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type Card, type LanesDatabase } from '../../services/database'

// Renders the whole app on a test database (no sample board) and uses the add-card form
// in column 'To do'. Every refused title must leave the stored cards exactly as they were.
let databaseName = ''
let database: LanesDatabase

const LENGTH_MESSAGE = 'Card title must be 1–120 characters'
const SEEDED_CARDS: Card[] = [
  { id: 'todo-1', boardId: 'board-1', columnId: 'todo', title: 'Plan launch', position: 0 },
  { id: 'doing-1', boardId: 'board-1', columnId: 'doing', title: 'Review copy', position: 0 },
].map((card) => ({ ...card, description: '', dueDate: null, labelIds: [] }))
// Dexie returns rows sorted by their id key, so compare stored rows in that order.
const SEEDED_CARDS_BY_ID = [...SEEDED_CARDS].sort((a, b) => a.id.localeCompare(b.id))

async function seedBoard() {
  await database.table('boards').put({ id: 'board-1', name: 'Cards board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database.table('columns').bulkPut([
    { id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 },
    { id: 'doing', boardId: 'board-1', name: 'Doing', cardLimit: null, position: 1 },
  ])
  await database.table('cards').bulkPut(SEEDED_CARDS)
}

async function findTodoAddCardParts() {
  const todo = await screen.findByRole('region', { name: 'To do' })
  const titleField = await within(todo).findByRole('textbox', { name: 'Card title' })
  const addButton = within(todo).getByRole('button', { name: 'Add card' })
  const cardList = within(todo).getByRole('list', { name: 'Cards in To do' })
  return { todo, titleField, addButton, cardList }
}

function readCardListTitles(cardList: HTMLElement) {
  return within(cardList)
    .queryAllByRole('listitem')
    .map((item) => item.textContent?.trim())
}

async function submitTitle(rawTitle: string) {
  const parts = await findTodoAddCardParts()
  fireEvent.change(parts.titleField, { target: { value: rawTitle } })
  fireEvent.click(parts.addButton)
  return parts
}

describe('add-card form', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedBoard()
    render(<LanesApp database={database} />)
  })

  afterEach(async () => {
    cleanup()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_2_shows_a_hidden_label_placeholder_and_add_card_button', async () => {
    const { titleField, addButton } = await findTodoAddCardParts()

    expect(titleField).toHaveAttribute('placeholder', 'Add a card')
    expect(addButton).toHaveAccessibleName('Add card')
  })

  it.each([
    ['blank', '   '],
    ['121 characters after trimming', `  ${'x'.repeat(121)} `],
  ])('test_AC_2_refuses_a_%s_title_keeps_the_text_and_stores_nothing', async (_case, rawTitle) => {
    const { todo, titleField, cardList } = await submitTitle(rawTitle)

    const alert = await within(todo).findByRole('alert')
    expect(alert).toHaveTextContent(LENGTH_MESSAGE)
    expect(titleField).toHaveAttribute('aria-invalid', 'true')
    expect(titleField).toHaveAccessibleDescription(LENGTH_MESSAGE)
    expect(titleField).toHaveValue(rawTitle)
    expect(readCardListTitles(cardList)).toEqual(['Plan launch'])
    expect(await database.table('cards').orderBy('id').toArray()).toEqual(SEEDED_CARDS_BY_ID)
  })

  it('test_AC_2_error_clears_on_the_next_edit', async () => {
    const { todo, titleField } = await submitTitle('   ')
    await within(todo).findByRole('alert')

    fireEvent.change(titleField, { target: { value: '   W' } })

    await waitFor(() => expect(within(todo).queryByRole('alert')).not.toBeInTheDocument())
    expect(titleField).not.toHaveAttribute('aria-invalid', 'true')
  })

  it('test_AC_2_saves_120_characters_padded_with_spaces_as_the_trimmed_title_last', async () => {
    const title = 'y'.repeat(120)
    const { todo, titleField, cardList } = await submitTitle(`   ${title}  `)

    await waitFor(() => expect(readCardListTitles(cardList)).toEqual(['Plan launch', title]))
    expect(titleField).toHaveValue('')
    expect(within(todo).queryByRole('alert')).not.toBeInTheDocument()
    const savedCards = await database.table('cards').toArray()
    expect(savedCards).toHaveLength(3)
    expect(savedCards).toEqual(expect.arrayContaining(SEEDED_CARDS))
    expect(savedCards.find((card) => card.title === title)).toEqual({
      id: expect.any(String),
      boardId: 'board-1',
      columnId: 'todo',
      title,
      description: '',
      dueDate: null,
      labelIds: [],
      position: 1,
    })
  })

  it('test_AC_2_shows_a_title_with_markup_as_plain_text', async () => {
    const { cardList } = await submitTitle('<b>x</b>')

    await waitFor(() => expect(readCardListTitles(cardList)).toEqual(['Plan launch', '<b>x</b>']))
    expect(cardList.querySelector('b')).toBeNull()
  })

  it('test_AC_2_a_failed_write_shows_couldnt_save_and_keeps_the_typed_text', async () => {
    let creatingHookThrew = false
    database.table('cards').hook('creating', () => {
      creatingHookThrew = true
      throw new Error('Simulated storage failure')
    })
    const { todo, titleField } = await submitTitle('Write press release')

    expect(await within(todo).findByRole('alert')).toHaveTextContent("Couldn't save. Try again.")
    expect(creatingHookThrew).toBe(true)
    expect(titleField).toHaveValue('Write press release')
    expect(await database.table('cards').orderBy('id').toArray()).toEqual(SEEDED_CARDS_BY_ID)
  })
})
