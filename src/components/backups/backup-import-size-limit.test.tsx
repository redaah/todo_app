import { fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { LanesDatabase } from '../../services/database'
import {
  endBackupTest,
  findAnnouncement,
  findShownOpenBoard,
  renderLanesAppForBackup,
  startBackupTest,
} from './backup-test-app'
import { MAX_LANES_EXPORT_BYTES } from './lanes-export-format'
import { readLanesTablesSnapshot, seedSavedBoards } from './lanes-tables-snapshot.fixture'
import { toLanesExportText } from './two-board-lanes-export.fixture'

// A valid export whose reported size is over the limit is refused unread: a huge file must not
// freeze the tab. The size is faked so the test does not build a 20 MB string.
function pickFileOfSize(text: string, size: number): void {
  const file = new File([text], 'backup.json', { type: 'application/json' })
  Object.defineProperty(file, 'size', { value: size })
  fireEvent.change(screen.getByTestId('import-file-input'), { target: { files: [file] } })
}

let database: LanesDatabase

describe('importing a file over the size limit', () => {
  beforeEach(async () => {
    database = await startBackupTest()
    await seedSavedBoards(database, ['Old A'])
  })

  afterEach(async () => {
    await endBackupTest(database)
  })

  it('refuses a file over the limit and changes nothing', async () => {
    await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')
    const before = await readLanesTablesSnapshot(database)

    pickFileOfSize(toLanesExportText(), MAX_LANES_EXPORT_BYTES + 1)

    expect(await findAnnouncement('This file is not a Lanes export', 'alert')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await readLanesTablesSnapshot(database)).toEqual(before)
  })

  it('still reads a valid file at the limit', async () => {
    await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')

    pickFileOfSize(toLanesExportText(), MAX_LANES_EXPORT_BYTES)

    expect(await screen.findByRole('dialog')).toBeVisible()
  })
})
