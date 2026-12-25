import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type LanesDatabase } from '../../services/database'

// Title, description and label name are markup-looking strings. They must show as literal
// text, and no b, img or i element may appear in the board area (main) or the editor.
let databaseName = ''
let database: LanesDatabase

const TITLE = '<b>x</b>'
const DESCRIPTION = '<img src=x onerror=alert(1)>'
const LABEL_NAME = '<i>y</i>'
const MARKUP_ELEMENTS = 'b, img, i'

async function seedBoard() {
  await database.table('boards').put({ id: 'board-1', name: 'Markup board', position: 0 })
  await database.table('settings').put({ key: 'openBoardId', value: 'board-1' })
  await database
    .table('columns')
    .put({ id: 'todo', boardId: 'board-1', name: 'To do', cardLimit: null, position: 0 })
  await database
    .table('labels')
    .put({ id: 'label-markup', boardId: 'board-1', name: LABEL_NAME, colour: 'purple' })
  await database.table('cards').put({
    id: 'card-1',
    boardId: 'board-1',
    columnId: 'todo',
    title: TITLE,
    description: DESCRIPTION,
    dueDate: null,
    labelIds: ['label-markup'],
    position: 0,
  })
}

async function openEditor() {
  fireEvent.click(await screen.findByRole('button', { name: TITLE }))
  return screen.findByRole('dialog', { name: 'Edit card' })
}

describe('card editor plain text', () => {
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

  it('test_AC_3_tile_shows_title_and_label_as_literal_text_and_no_markup_elements', async () => {
    const tile = await screen.findByRole('button', { name: TITLE })

    expect(within(tile).getByText(TITLE, { exact: true })).toBeVisible()
    expect(await within(tile).findByText(LABEL_NAME, { exact: true })).toBeVisible()
    expect(tile).toHaveAccessibleDescription(expect.stringContaining(`Labels: ${LABEL_NAME}`))
    expect(screen.getByRole('main').querySelector(MARKUP_ELEMENTS)).toBeNull()
  })

  it('test_AC_3_editor_fields_hold_the_exact_strings_and_no_markup_elements', async () => {
    const dialog = await openEditor()

    expect(within(dialog).getByRole('textbox', { name: 'Title' })).toHaveValue(TITLE)
    expect(within(dialog).getByRole('textbox', { name: 'Description' })).toHaveValue(DESCRIPTION)
    expect(await within(dialog).findByRole('checkbox', { name: LABEL_NAME })).toBeChecked()
    expect(dialog.querySelector(MARKUP_ELEMENTS)).toBeNull()
    expect(screen.getByRole('main').querySelector(MARKUP_ELEMENTS)).toBeNull()
  })

  it('test_AC_3_markup_saved_through_the_editor_stays_literal_text', async () => {
    const dialog = await openEditor()
    fireEvent.change(within(dialog).getByRole('textbox', { name: 'Title' }), {
      target: { value: '<i>new</i> & <b>bold</b>' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))

    const tile = await screen.findByRole('button', { name: '<i>new</i> & <b>bold</b>' })
    expect(within(tile).getByText('<i>new</i> & <b>bold</b>', { exact: true })).toBeVisible()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('main').querySelector(MARKUP_ELEMENTS)).toBeNull()
  })
})
