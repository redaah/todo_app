import { screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { LanesDatabase } from '../../services/database'
import {
  endBackupTest,
  findAnnouncement,
  findShownOpenBoard,
  pickImportFile,
  renderLanesAppForBackup,
  startBackupTest,
} from './backup-test-app'
import { readLanesTablesSnapshot, seedSavedBoards } from './lanes-tables-snapshot.fixture'
import { toLanesExportText, withFileChange } from './two-board-lanes-export.fixture'

// Saved boards 'Old A' and 'Old B'; each file below breaks one rule. The user sees the alert,
// no replace dialog opens, and all six tables are exactly as before.
const BOARD_1_CARD_1 = 'boards.0.columns.0.cards.0'
const BOARD_2_CARD_1 = 'boards.1.columns.0.cards.0'
const changed = (path: string, value: unknown) => toLanesExportText(withFileChange(path, value))

const REFUSED_FILES: [string, string][] = [
  ['text that is not JSON', 'hello'],
  ['a file without format lanes-export', changed('format', undefined)],
  ['version 2', changed('version', 2)],
  ['a blank card title on the second board', changed(`${BOARD_2_CARD_1}.title`, '   ')],
  [
    'a 200-character card title on the second board',
    changed(`${BOARD_2_CARD_1}.title`, 't'.repeat(200)),
  ],
  ['a column limit of 0', changed('boards.0.columns.0.cardLimit', 0)],
  ['a 61-character column name', changed('boards.0.columns.1.name', 'c'.repeat(61))],
  [
    'a card naming a label only the other board has',
    changed(`${BOARD_2_CARD_1}.labelNames`, ['Urgent']),
  ],
  ['a label colour pink', changed('boards.0.labels.0.colour', 'pink')],
  ['a due date 2026-13-40', changed(`${BOARD_2_CARD_1}.dueDate`, '2026-13-40')],
  ['a checklist item done yes', changed(`${BOARD_1_CARD_1}.checklistItems.0.done`, 'yes')],
  [
    'a card naming urgent for the label Urgent',
    changed(`${BOARD_1_CARD_1}.labelNames`, ['urgent']),
  ],
]
let database: LanesDatabase

describe('importing a file that is not a Lanes export', () => {
  beforeEach(async () => {
    database = await startBackupTest()
    await seedSavedBoards(database, ['Old A', 'Old B'])
  })

  afterEach(async () => {
    await endBackupTest(database)
  })

  it.each(REFUSED_FILES)('test_AC_3_refuses_%s_and_changes_nothing', async (_case, text) => {
    await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')
    const before = await readLanesTablesSnapshot(database)

    pickImportFile(text)

    expect(await findAnnouncement('This file is not a Lanes export', 'alert')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await readLanesTablesSnapshot(database)).toEqual(before)
    expect((await findShownOpenBoard('Old A')).selectedOption).toBe('Old A')
  })

  it('test_AC_3_focus_returns_to_import_after_a_refused_file', async () => {
    const importButton = await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')

    pickImportFile('hello')

    await findAnnouncement('This file is not a Lanes export', 'alert')
    await waitFor(() => expect(importButton).toHaveFocus())
    expect(importButton).toBeEnabled()
  })
})
