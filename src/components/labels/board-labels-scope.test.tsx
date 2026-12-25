import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { LanesApp } from '../../lanes-app'
import { openLanesDatabase, type LanesDatabase } from '../../services/database'

// Board A ('Launch', open) has label 'Urgent' and two cards; board B ('Offsite') has 'Later'.
// The editor offers only the open board's labels, also after switching boards.
let databaseName = ''
let database: LanesDatabase

function card(id: string, boardId: string, columnId: string, title: string, position: number) {
  return { id, boardId, columnId, title, description: '', dueDate: null, labelIds: [], position }
}

async function seedTwoBoards() {
  await database.table('boards').bulkPut([
    { id: 'board-a', name: 'Launch', position: 0 },
    { id: 'board-b', name: 'Offsite', position: 1 },
  ])
  await database.table('settings').put({ key: 'openBoardId', value: 'board-a' })
  await database.table('columns').bulkPut([
    { id: 'col-a', boardId: 'board-a', name: 'To do', cardLimit: null, position: 0 },
    { id: 'col-b', boardId: 'board-b', name: 'Ideas', cardLimit: null, position: 0 },
  ])
  await database.table('labels').bulkPut([
    { id: 'label-urgent', boardId: 'board-a', name: 'Urgent', colour: 'red' },
    { id: 'label-later', boardId: 'board-b', name: 'Later', colour: 'blue' },
  ])
  await database
    .table('cards')
    .bulkPut([
      card('a1', 'board-a', 'col-a', 'First launch card', 0),
      card('a2', 'board-a', 'col-a', 'Second launch card', 1),
      card('b1', 'board-b', 'col-b', 'Book the venue', 0),
    ])
}

async function openEditorFor(cardTitle: string) {
  fireEvent.click(await screen.findByRole('button', { name: cardTitle }))
  return screen.findByRole('dialog', { name: 'Edit card' })
}

/** The Labels group holds exactly one checkbox, and it is named `labelName`. */
async function expectOnlyOfferedLabel(dialog: HTMLElement, labelName: string) {
  const labels = within(dialog).getByRole('group', { name: 'Labels' })
  const offered = await within(labels).findByRole('checkbox', { name: labelName })
  expect(within(labels).getAllByRole('checkbox')).toEqual([offered])
}

async function switchToBoard(boardName: string) {
  const switcher = screen.getByRole('combobox', { name: 'Board' })
  const option = within(switcher).getByRole('option', { name: boardName }) as HTMLOptionElement
  fireEvent.change(switcher, { target: { value: option.value } })
  await screen.findByRole('heading', { level: 2, name: boardName })
}

describe('labels belong to one board', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await seedTwoBoards()
    render(<LanesApp database={database} />)
  })

  afterEach(async () => {
    cleanup()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('test_AC_5_second_card_on_board_a_offers_urgent_and_not_later', async () => {
    const dialog = await openEditorFor('Second launch card')

    expect(await within(dialog).findByRole('checkbox', { name: 'Urgent' })).not.toBeChecked()
    expect(within(dialog).queryByRole('checkbox', { name: 'Later' })).not.toBeInTheDocument()
    await expectOnlyOfferedLabel(dialog, 'Urgent')
  })

  it('test_AC_5_card_on_board_b_offers_later_and_not_urgent_after_switching', async () => {
    fireEvent.click(
      within(await openEditorFor('Second launch card')).getByRole('button', { name: 'Cancel' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    await switchToBoard('Offsite')
    const dialog = await openEditorFor('Book the venue')

    expect(await within(dialog).findByRole('checkbox', { name: 'Later' })).not.toBeChecked()
    expect(within(dialog).queryByRole('checkbox', { name: 'Urgent' })).not.toBeInTheDocument()
    await expectOnlyOfferedLabel(dialog, 'Later')
  })

  it('test_AC_5_a_label_created_on_board_a_is_not_offered_on_board_b', async () => {
    const dialogOnA = await openEditorFor('First launch card')
    fireEvent.change(within(dialogOnA).getByRole('textbox', { name: 'Label name' }), {
      target: { value: 'Soon' },
    })
    fireEvent.click(within(dialogOnA).getByRole('button', { name: 'Create label' }))
    await within(dialogOnA).findByRole('checkbox', { name: 'Soon' })
    fireEvent.click(within(dialogOnA).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    await switchToBoard('Offsite')
    const dialogOnB = await openEditorFor('Book the venue')

    await within(dialogOnB).findByRole('checkbox', { name: 'Later' })
    expect(within(dialogOnB).queryByRole('checkbox', { name: 'Soon' })).not.toBeInTheDocument()
    expect(await database.table('labels').where('boardId').equals('board-a').count()).toBe(2)
  })
})
