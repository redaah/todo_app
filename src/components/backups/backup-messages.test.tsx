import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LanesDatabase } from '../../services/database'
import { downloadTextFile, readFileAsText } from '../../services/file-transfer'
import {
  endBackupTest,
  findAnnouncement,
  findShownOpenBoard,
  pickImportFile,
  renderLanesAppForBackup,
  startBackupTest,
} from './backup-test-app'
import { seedSavedBoards } from './lanes-tables-snapshot.fixture'
import { toLanesExportText } from './two-board-lanes-export.fixture'

// The message bar under the top bar. The download itself is mocked (jsdom has no Blob URLs);
// the backups folder must reach file-transfer through its index for the mock to apply.
vi.mock('../../services/file-transfer', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../services/file-transfer')>()
  return { ...real, readFileAsText: vi.fn(real.readFileAsText), downloadTextFile: vi.fn() }
})
const OLD_A_FILE = {
  format: 'lanes-export',
  version: 1,
  boards: [
    {
      name: 'Old A',
      labels: [{ name: 'Old label', colour: 'blue' }],
      columns: [
        {
          name: 'Old column',
          cardLimit: 5,
          cards: [
            {
              ...{
                title: 'Old card 1',
                description: 'Kept until replaced.',
                dueDate: '2026-03-01',
              },
              ...{ labelNames: ['Old label'], checklistItems: [{ text: 'Old item', done: true }] },
            },
          ],
        },
      ],
    },
  ],
}
let database: LanesDatabase

async function renderWithOneBoard() {
  const importButton = await renderLanesAppForBackup(database)
  await findShownOpenBoard('Old A')
  return { importButton, exportButton: screen.getByRole('button', { name: 'Export' }) }
}

describe('backup messages', () => {
  beforeEach(async () => {
    vi.mocked(downloadTextFile).mockClear()
    vi.mocked(readFileAsText).mockClear()
    database = await startBackupTest()
    await seedSavedBoards(database, ['Old A'])
  })

  afterEach(async () => {
    await endBackupTest(database)
  })

  it('test_AC_1_export_downloads_the_dated_file_and_says_backup_exported', async () => {
    const { exportButton } = await renderWithOneBoard()
    exportButton.focus()

    fireEvent.click(exportButton)

    expect(await findAnnouncement('Backup exported.', 'status')).toBeVisible()
    expect(downloadTextFile).toHaveBeenCalledTimes(1)
    const [fileName, text] = vi.mocked(downloadTextFile).mock.calls[0]
    expect(fileName).toBe('lanes-backup-2026-03-10.json')
    expect(text).toBe(JSON.stringify(OLD_A_FILE, null, 2))
    await waitFor(() => expect(exportButton).toHaveFocus())
  })

  it('test_AC_1_a_failed_export_says_couldnt_export', async () => {
    vi.mocked(downloadTextFile).mockImplementationOnce(() => {
      throw new Error('Download blocked')
    })
    const { exportButton } = await renderWithOneBoard()

    fireEvent.click(exportButton)

    expect(await findAnnouncement("Couldn't export. Try again.", 'alert')).toBeVisible()
    expect(screen.queryByText('Backup exported.')).not.toBeInTheDocument()
  })

  it('test_AC_3_the_live_regions_are_in_the_page_before_any_message', async () => {
    const { exportButton } = await renderWithOneBoard()
    const liveRegionsBefore = new Set(document.querySelectorAll('[role="status"], [role="alert"]'))

    fireEvent.click(exportButton)
    const success = await findAnnouncement('Backup exported.', 'status')
    pickImportFile('hello')
    const error = await findAnnouncement('This file is not a Lanes export', 'alert')

    expect(liveRegionsBefore.has(success)).toBe(true)
    expect(liveRegionsBefore.has(error)).toBe(true)
  })

  it('test_AC_3_dismiss_hides_the_error_and_the_next_action_replaces_it', async () => {
    const { exportButton } = await renderWithOneBoard()
    pickImportFile('hello')
    await findAnnouncement('This file is not a Lanes export', 'alert')

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))

    await waitFor(() =>
      expect(screen.queryByText('This file is not a Lanes export')).not.toBeInTheDocument(),
    )
    pickImportFile('hello')
    await findAnnouncement('This file is not a Lanes export', 'alert')
    fireEvent.click(exportButton)
    await findAnnouncement('Backup exported.', 'status')
    expect(screen.queryByText('This file is not a Lanes export')).not.toBeInTheDocument()
  })

  it('test_AC_3_an_unreadable_file_is_not_a_lanes_export', async () => {
    vi.mocked(readFileAsText).mockRejectedValueOnce(new Error('NotReadableError'))
    await renderWithOneBoard()

    pickImportFile(toLanesExportText())

    expect(await findAnnouncement('This file is not a Lanes export', 'alert')).toBeVisible()
    expect(readFileAsText).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
