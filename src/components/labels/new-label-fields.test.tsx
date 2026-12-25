import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type Card, type LanesDatabase } from '../../services/database'

// A board with no labels and one card. Creating a label saves it to the board at once,
// unattached; the card row never changes until "Save".
let databaseName = ''
let database: LanesDatabase

const SEEDED_CARD: Card = {
  id: 'card-1',
  boardId: 'board-1',
  columnId: 'todo',
  title: 'Draft blog post',
  description: '',
  dueDate: null,
  labelIds: [],
  position: 0,
}

async function seedBoard() {
  await database.table('boards').put({ id: 'board-1', name: 'Label board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database
    .table('columns')
    .put({ id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  await database.table('cards').put(SEEDED_CARD)
}

/** Enter as a browser does it: keydown, then (unless the code cancelled it) the implicit submit
 *  of the field's form. No user-event package here, so the default action is done by hand:
 *  if "New label" Enter is not cancelled, the card form submits and the test must fail. */
function pressEnterWithImplicitSubmit(field: HTMLElement) {
  const notCancelled = fireEvent.keyDown(field, { key: 'Enter', code: 'Enter' })
  if (notCancelled) (field as HTMLInputElement).form?.requestSubmit()
}

async function openEditor() {
  fireEvent.click(await screen.findByRole('button', { name: 'Draft blog post' }))
  const dialog = await screen.findByRole('dialog', { name: 'Edit card' })
  const newLabel = within(dialog).getByRole('group', { name: 'New label' })
  return {
    dialog,
    newLabel,
    nameField: within(newLabel).getByRole('textbox', { name: 'Label name' }),
  }
}

describe('new label fields in the card editor', () => {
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

  it('test_AC_4_shows_the_empty_message_and_six_colours_with_red_chosen', async () => {
    const { dialog, newLabel } = await openEditor()

    expect(within(dialog).getByText('No labels on this board yet. Create one below.')).toBeVisible()
    const colour = within(newLabel).getByRole('group', { name: 'Colour' })
    const radioNames = ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple']
    const radios = radioNames.map((name) => within(colour).getByRole('radio', { name }))
    expect(within(colour).getAllByRole('radio')).toEqual(radios)
    expect(within(colour).getByRole('radio', { name: 'Red' })).toBeChecked()
  })

  it('test_AC_4_create_label_saves_it_unattached_focuses_it_and_resets_the_fields', async () => {
    const { dialog, newLabel, nameField } = await openEditor()
    fireEvent.change(nameField, { target: { value: '  Docs ' } })
    fireEvent.click(within(newLabel).getByRole('radio', { name: 'Blue' }))
    fireEvent.click(within(newLabel).getByRole('button', { name: 'Create label' }))

    const checkbox = await within(dialog).findByRole('checkbox', { name: 'Docs' })
    expect(checkbox).not.toBeChecked()
    await waitFor(() => expect(checkbox).toHaveFocus())
    expect(nameField).toHaveValue('')
    expect(within(newLabel).getByRole('radio', { name: 'Red' })).toBeChecked()
    expect(await database.table('labels').toArray()).toEqual([
      { id: expect.any(String), boardId: 'board-1', name: 'Docs', colour: 'blue' },
    ])
    expect(await database.table('cards').toArray()).toEqual([SEEDED_CARD])
  })

  it('test_AC_4_enter_in_label_name_creates_the_label_and_keeps_the_editor_open', async () => {
    const { dialog, nameField } = await openEditor()
    fireEvent.change(within(dialog).getByRole('textbox', { name: 'Title' }), {
      target: { value: 'Changed title' },
    })
    fireEvent.change(nameField, { target: { value: 'Urgent' } })
    pressEnterWithImplicitSubmit(nameField)

    expect(await within(dialog).findByRole('checkbox', { name: 'Urgent' })).not.toBeChecked()
    await waitFor(() => expect(nameField).toHaveValue(''))
    const saveButton = within(dialog).getByRole('button', { name: 'Save' })
    await waitFor(() => expect(saveButton).not.toHaveAttribute('aria-busy', 'true'))
    expect(saveButton).toBeEnabled()
    expect(screen.getByRole('dialog', { name: 'Edit card' })).toBeVisible()
    expect(await database.table('labels').count()).toBe(1)
    expect(await database.table('cards').toArray()).toEqual([SEEDED_CARD])
  })

  it.each([
    ['spaces only', '   ', 'Label name must be 1–30 characters'],
    ['31 characters', 'q'.repeat(31), 'Label name must be 1–30 characters'],
    ['a duplicate in another case', 'urgent', 'A label with this name already exists'],
  ])('test_AC_6_refuses_%s_keeps_the_text_and_stores_nothing', async (_case, name, message) => {
    await database
      .table('labels')
      .put({ id: 'label-urgent', boardId: 'board-1', name: 'Urgent', colour: 'red' })
    const { newLabel, nameField } = await openEditor()
    fireEvent.change(nameField, { target: { value: name } })
    fireEvent.click(within(newLabel).getByRole('button', { name: 'Create label' }))

    expect(await within(newLabel).findByRole('alert')).toHaveTextContent(message)
    expect(nameField).toHaveValue(name)
    expect(nameField).toHaveAttribute('aria-invalid', 'true')
    expect(await database.table('labels').count()).toBe(1)
  })

  it('test_AC_4_cancel_keeps_a_new_label_on_the_board_and_off_the_card', async () => {
    const { dialog, newLabel, nameField } = await openEditor()
    fireEvent.change(nameField, { target: { value: 'Urgent' } })
    fireEvent.click(within(newLabel).getByRole('button', { name: 'Create label' }))
    fireEvent.click(await within(dialog).findByRole('checkbox', { name: 'Urgent' }))
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await database.table('labels').count()).toBe(1)
    expect(await database.table('cards').toArray()).toEqual([SEEDED_CARD])
  })
})
