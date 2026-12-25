import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type Card, type LanesDatabase } from '../../services/database'

// One card 'Draft blog post' with a description and label 'Urgent'. Every refused title must
// keep the stored card exactly as it was (title, description and labels) and the editor open.
let databaseName = ''
let database: LanesDatabase

const LENGTH_MESSAGE = 'Card title must be 1–120 characters'
const SEEDED_CARD: Card = {
  id: 'card-1',
  boardId: 'board-1',
  columnId: 'todo',
  title: 'Draft blog post',
  description: 'Old notes',
  dueDate: null,
  labelIds: ['label-urgent'],
  position: 0,
}

async function seedBoard() {
  await database.table('boards').put({ id: 'board-1', name: 'Editor board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database
    .table('columns')
    .put({ id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  await database
    .table('labels')
    .put({ id: 'label-urgent', boardId: 'board-1', name: 'Urgent', colour: 'red' })
  await database.table('cards').put(SEEDED_CARD)
}

async function openEditorWithChangedDraft() {
  fireEvent.click(await screen.findByRole('button', { name: 'Draft blog post' }))
  const dialog = await screen.findByRole('dialog', { name: 'Edit card' })
  const titleField = within(dialog).getByRole('textbox', { name: 'Title' })
  fireEvent.change(within(dialog).getByRole('textbox', { name: 'Description' }), {
    target: { value: 'New notes' },
  })
  fireEvent.click(await within(dialog).findByRole('checkbox', { name: 'Urgent' }))
  return { dialog, titleField, saveButton: within(dialog).getByRole('button', { name: 'Save' }) }
}

/** "Save" is clickable again: no save is running, so any write it would make has happened. */
async function waitForSaveGuardToSettle(saveButton: HTMLElement) {
  await waitFor(() => {
    expect(saveButton).toBeEnabled()
    expect(saveButton).not.toHaveAttribute('aria-busy', 'true')
  })
}

async function expectNothingSaved() {
  expect(screen.getByRole('dialog', { name: 'Edit card' })).toBeVisible()
  expect(await database.table('cards').toArray()).toEqual([SEEDED_CARD])
  const list = screen.getByRole('list', { name: 'Cards in To do' })
  expect(within(list).getByRole('button', { name: 'Draft blog post' })).toBeInTheDocument()
}

describe('card editor title errors', () => {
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

  it.each([
    ['empty', ''],
    ['spaces only', '   '],
    ['121 characters after trimming', `  ${'x'.repeat(121)} `],
  ])('test_AC_2_refuses_a_%s_title_keeps_the_editor_open_and_saves_nothing', async (_c, title) => {
    const { dialog, titleField, saveButton } = await openEditorWithChangedDraft()

    fireEvent.change(titleField, { target: { value: title } })
    fireEvent.click(saveButton)

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(LENGTH_MESSAGE)
    expect(titleField).toHaveAttribute('aria-invalid', 'true')
    expect(titleField).toHaveAccessibleDescription(LENGTH_MESSAGE)
    expect(titleField).toHaveFocus()
    expect(titleField).toHaveValue(title)
    expect(within(dialog).getByRole('textbox', { name: 'Description' })).toHaveValue('New notes')
    await expectNothingSaved()
  })

  it('test_AC_2_refuses_all_three_titles_in_a_row_in_one_open_editor', async () => {
    const { dialog, titleField, saveButton } = await openEditorWithChangedDraft()

    for (const title of ['', '   ', 'y'.repeat(121)]) {
      await waitForSaveGuardToSettle(saveButton)
      fireEvent.change(titleField, { target: { value: title } })
      fireEvent.click(saveButton)

      await waitFor(() =>
        expect(within(dialog).getByRole('alert')).toHaveTextContent(LENGTH_MESSAGE),
      )
      await waitForSaveGuardToSettle(saveButton)
      expect(titleField).toHaveValue(title)
      await expectNothingSaved()
    }
  })

  it('test_AC_2_saves_120_characters_padded_with_spaces_trimmed_and_closes', async () => {
    const title = 'z'.repeat(120)
    const { titleField, saveButton } = await openEditorWithChangedDraft()

    fireEvent.change(titleField, { target: { value: `   ${title}  ` } })
    fireEvent.click(saveButton)

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await database.table('cards').get('card-1')).toEqual({
      ...SEEDED_CARD,
      title,
      description: 'New notes',
      labelIds: [],
    })
    await waitFor(() => expect(screen.getByRole('button', { name: title })).toHaveFocus())
    expect(screen.getByText('Card saved.', { exact: true })).toBeInTheDocument()
  })
})
