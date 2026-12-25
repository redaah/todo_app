import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { LanesDatabase } from '../../services/database'
import {
  endBackupTest,
  findAnnouncement,
  findReplaceDialog,
  findShownOpenBoard,
  pickImportFile,
  renderLanesAppForBackup,
  startBackupTest,
} from './backup-test-app'
import { readLanesTablesSnapshot, seedSavedBoards } from './lanes-tables-snapshot.fixture'
import {
  TWO_BOARD_LANES_EXPORT,
  toLanesExportText,
  withFileChange,
} from './two-board-lanes-export.fixture'

// Import states from the screen spec: no boards (no "Export", no dialog), Escape = Cancel,
// and what the user sees and where focus lands after a successful Replace.
const TWO_BOARDS_TITLE = 'Replace your 2 boards with 2 boards from the file?'
let database: LanesDatabase

describe('import states', () => {
  beforeEach(async () => {
    database = await startBackupTest()
  })

  afterEach(async () => {
    await endBackupTest(database)
  })

  it('test_AC_4_with_no_boards_export_is_hidden_and_import_writes_without_a_dialog', async () => {
    await renderLanesAppForBackup(database)
    expect(await screen.findByRole('heading', { level: 2, name: 'No boards yet' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Export' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Import' })).toHaveLength(1)

    pickImportFile(toLanesExportText(withFileChange('boards', [TWO_BOARD_LANES_EXPORT.boards[0]])))

    expect(await findAnnouncement('Backup imported: 1 board.', 'status')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const shown = await findShownOpenBoard('Launch plan')
    expect(shown.optionNames).toEqual(['Launch plan'])
    await waitFor(() => expect(shown.heading).toHaveFocus())
    expect(screen.getByRole('button', { name: 'Export' })).toBeVisible()
  })

  it('test_AC_4_escape_works_like_cancel_and_focus_returns_to_import', async () => {
    await seedSavedBoards(database, ['Old A', 'Old B'])
    const importButton = await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')
    const before = await readLanesTablesSnapshot(database)
    pickImportFile(toLanesExportText())
    const { dialog } = await findReplaceDialog(TWO_BOARDS_TITLE)

    fireEvent.keyDown(dialog, { key: 'Escape', code: 'Escape' })

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(importButton).toHaveFocus())
    expect(await readLanesTablesSnapshot(database)).toEqual(before)
    expect(screen.queryByText(/^Backup imported/)).not.toBeInTheDocument()
  })

  it('test_AC_2_replace_moves_focus_to_the_new_board_heading_and_says_imported', async () => {
    await seedSavedBoards(database, ['Old A', 'Old B'])
    await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')
    pickImportFile(toLanesExportText())

    fireEvent.click((await findReplaceDialog(TWO_BOARDS_TITLE)).replaceButton)

    expect(await findAnnouncement('Backup imported: 2 boards.', 'status')).toBeVisible()
    const { heading } = await findShownOpenBoard('Launch plan')
    await waitFor(() => expect(heading).toHaveFocus())
    expect(heading).toHaveAttribute('tabindex', '-1')
  })

  it('test_AC_4_two_quick_replace_clicks_write_the_boards_once', async () => {
    await seedSavedBoards(database, ['Old A', 'Old B'])
    await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')
    let boardsWritten = 0
    database.table('boards').hook('creating', () => {
      boardsWritten += 1
    })
    pickImportFile(toLanesExportText())
    const { replaceButton } = await findReplaceDialog(TWO_BOARDS_TITLE)

    fireEvent.click(replaceButton)
    fireEvent.click(replaceButton)

    expect(await findAnnouncement('Backup imported: 2 boards.', 'status')).toBeVisible()
    await findShownOpenBoard('Launch plan')
    // A read of boards waits for any earlier write to boards, so a second replace still
    // running would finish before this count and before the hook total is checked.
    expect(await database.table('boards').count()).toBe(2)
    expect(boardsWritten).toBe(TWO_BOARD_LANES_EXPORT.boards.length)
  })
})
