import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Dexie } from 'dexie'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LanesApp } from './lanes-app'
import { createBoard, openLanesDatabase, type LanesDatabase } from './services/database'

// A failed board delete must not look like a Cancel: the dialog stays, says what happened,
// and the board is still there.
let databaseName = ''
let database: LanesDatabase

describe('deleting a board when the database write fails', () => {
  beforeEach(async () => {
    databaseName = `lanes-test-${crypto.randomUUID()}`
    database = await openLanesDatabase(databaseName)
    await createBoard(database, 'Roadmap')
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(async () => {
    cleanup()
    vi.restoreAllMocks()
    database.close()
    await Dexie.delete(databaseName)
  })

  it('keeps the dialog open with an alert and keeps the board', async () => {
    render(<LanesApp database={database} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Delete board' }))
    const dialog = await screen.findByRole('dialog', { name: 'Delete board?' })
    database.boards.hook('deleting', () => {
      throw new Error('disk full')
    })

    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      "Couldn't delete. Try again.",
    )
    expect(dialog).toBeVisible()
    expect(within(dialog).getByRole('button', { name: 'Delete' })).toBeEnabled()
    expect(await database.boards.count()).toBe(1)
    expect(console.error).toHaveBeenCalledWith('Deleting the board failed', expect.any(Error))
  })
})
