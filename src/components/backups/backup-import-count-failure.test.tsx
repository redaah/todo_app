import { screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LanesDatabase } from '../../services/database'
import {
  endBackupTest,
  findAnnouncement,
  findShownOpenBoard,
  pickImportFile,
  renderLanesAppForBackup,
  startBackupTest,
} from './backup-test-app'
import { IMPORT_FAILED_MESSAGE } from './backup-copy'
import { readLanesTablesSnapshot, seedSavedBoards } from './lanes-tables-snapshot.fixture'
import { toLanesExportText } from './two-board-lanes-export.fixture'

// Counting the saved boards runs before the Replace question. If it fails, the import must
// end with a message, not a silent stop.
let database: LanesDatabase

describe('counting saved boards failing before import', () => {
  beforeEach(async () => {
    database = await startBackupTest()
    await seedSavedBoards(database, ['Old A'])
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(async () => {
    vi.restoreAllMocks()
    await endBackupTest(database)
  })

  it('shows import failed, asks nothing, changes nothing and focuses Import', async () => {
    const importButton = await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')
    const before = await readLanesTablesSnapshot(database)
    vi.spyOn(database.boards, 'count').mockRejectedValueOnce(new Error('storage gone'))

    pickImportFile(toLanesExportText())

    expect(await findAnnouncement(IMPORT_FAILED_MESSAGE, 'alert')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await readLanesTablesSnapshot(database)).toEqual(before)
    await waitFor(() => expect(importButton).toHaveFocus())
  })
})
