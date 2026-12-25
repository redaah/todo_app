import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readAllBoardRows, type LanesDatabase } from '../../services/database'
import {
  endBackupTest,
  findReplaceDialog,
  findShownOpenBoard,
  pickImportFile,
  renderLanesAppForBackup,
  startBackupTest,
} from './backup-test-app'
import { buildLanesBackup } from './build-lanes-backup'
import { seedSavedBoards } from './lanes-tables-snapshot.fixture'
import { TWO_BOARD_LANES_EXPORT, toLanesExportText } from './two-board-lanes-export.fixture'

// The database holds 'Old A' and 'Old B'; importing the two-board file and confirming
// "Replace" must store exactly what the file says, so exporting again gives the same file.
let database: LanesDatabase

async function importTwoBoardFileAndReplace() {
  await renderLanesAppForBackup(database)
  await findShownOpenBoard('Old A')
  pickImportFile(toLanesExportText())
  const { replaceButton } = await findReplaceDialog(
    'Replace your 2 boards with 2 boards from the file?',
  )
  fireEvent.click(replaceButton)
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
}

describe('import then export again', () => {
  beforeEach(async () => {
    database = await startBackupTest()
    await seedSavedBoards(database, ['Old A', 'Old B'])
  })

  afterEach(async () => {
    await endBackupTest(database)
  })

  it('test_AC_2_re_export_after_replace_equals_the_imported_file', async () => {
    await importTwoBoardFileAndReplace()
    await findShownOpenBoard('Launch plan')

    const exported = buildLanesBackup(await readAllBoardRows(database), '2026-03-10')

    expect(exported.file).toEqual(TWO_BOARD_LANES_EXPORT)
  })

  it('test_AC_2_the_first_imported_board_is_shown_and_the_switcher_lists_file_order', async () => {
    await importTwoBoardFileAndReplace()

    const shown = await findShownOpenBoard('Launch plan')

    expect(shown.heading).toBeVisible()
    expect(shown.selectedOption).toBe('Launch plan')
    expect(shown.optionNames).toEqual(['Launch plan', 'Away day'])
    expect(screen.queryByRole('heading', { level: 2, name: 'Old A' })).not.toBeInTheDocument()
  })

  it('test_AC_2_the_first_imported_board_columns_and_cards_are_on_screen', async () => {
    await importTwoBoardFileAndReplace()
    await findShownOpenBoard('Launch plan')

    expect(await screen.findByRole('region', { name: 'To do' })).toBeVisible()
    expect(screen.getByRole('region', { name: 'Done' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Write press release' })).toBeVisible()
    expect(screen.queryByRole('region', { name: 'Old column' })).not.toBeInTheDocument()
  })

  it('test_AC_2_replace_keeps_the_sample_marker_and_opens_the_first_board', async () => {
    await importTwoBoardFileAndReplace()
    await findShownOpenBoard('Launch plan')

    const settings = await database.table('settings').toArray()
    const launchPlan = await database.table('boards').where('position').equals(0).first()

    expect(settings).toContainEqual({ key: 'sampleBoardSeeded', value: true })
    expect(settings).toContainEqual({ key: 'openBoardId', value: launchPlan?.id })
    expect(launchPlan?.name).toBe('Launch plan')
  })
})
