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
import { IMPORT_FAILED_MESSAGE } from './backup-copy'
import { readLanesTablesSnapshot, seedSavedBoards } from './lanes-tables-snapshot.fixture'
import { toLanesExportText } from './two-board-lanes-export.fixture'

// Checklist items are written last, so a hook that throws there fails the replace partway:
// boards, labels, columns and cards were already written inside the transaction. One
// transaction means all of it rolls back.
let database: LanesDatabase

async function replaceWithFailingChecklistWrite() {
  const importButton = await renderLanesAppForBackup(database)
  await findShownOpenBoard('Old A')
  const before = await readLanesTablesSnapshot(database)
  database.table('checklistItems').hook('creating', () => {
    throw new Error('disk full')
  })
  pickImportFile(toLanesExportText())
  fireEvent.click(
    (await findReplaceDialog('Replace your 2 boards with 2 boards from the file?')).replaceButton,
  )
  return { importButton, before }
}

describe('a database write failing during Replace', () => {
  beforeEach(async () => {
    database = await startBackupTest()
    await seedSavedBoards(database, ['Old A', 'Old B'])
  })

  afterEach(async () => {
    await endBackupTest(database)
  })

  it('test_AC_5_message_matches_the_screen_copy', () => {
    expect(IMPORT_FAILED_MESSAGE).toBe('Import failed; your boards are unchanged')
  })

  it('test_AC_5_shows_import_failed_and_every_table_equals_its_state_before', async () => {
    const { before } = await replaceWithFailingChecklistWrite()

    expect(
      await findAnnouncement('Import failed; your boards are unchanged', 'alert'),
    ).toBeVisible()
    expect(await readLanesTablesSnapshot(database)).toEqual(before)
  })

  it('test_AC_5_closes_the_dialog_keeps_the_old_board_and_focuses_import', async () => {
    const { importButton } = await replaceWithFailingChecklistWrite()

    await findAnnouncement('Import failed; your boards are unchanged', 'alert')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    const shown = await findShownOpenBoard('Old A')
    expect(shown.optionNames).toEqual(['Old A', 'Old B'])
    expect(screen.queryByRole('heading', { level: 2, name: 'Launch plan' })).not.toBeInTheDocument()
    await waitFor(() => expect(importButton).toHaveFocus())
  })
})
