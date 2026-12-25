import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { LanesDatabase } from '../../services/database'
import {
  countImportInputResets,
  endBackupTest,
  findReplaceDialog,
  findShownOpenBoard,
  pickImportFile,
  renderLanesAppForBackup,
  startBackupTest,
} from './backup-test-app'
import { readLanesTablesSnapshot, seedSavedBoards } from './lanes-tables-snapshot.fixture'
import { TWO_BOARD_ROW_COUNTS, toLanesExportText } from './two-board-lanes-export.fixture'

// 3 saved boards (and, separately, 1) and a valid two-board file: import, Cancel, import the
// same file again, Replace. Cancel changes nothing; Replace leaves only the file's rows.
const SAVED_CASES: [number, string[], string][] = [
  [3, ['Old A', 'Old B', 'Old C'], 'Replace your 3 boards with 2 boards from the file?'],
  [1, ['Old A'], 'Replace your 1 board with 2 boards from the file?'],
]
const BODY =
  "All your current boards, with their columns, cards, labels and checklist items, will be deleted. This can't be undone."
let database: LanesDatabase

async function expectNoOrphanRows() {
  const rows = await readLanesTablesSnapshot(database)
  const ids = (table: string) => new Set(rows[table].map((row) => row.id))
  const labelBoard = new Map(rows.labels.map((label) => [label.id, label.boardId]))
  const columnBoard = new Map(rows.columns.map((column) => [column.id, column.boardId]))
  for (const column of rows.columns) expect(ids('boards').has(column.boardId)).toBe(true)
  for (const label of rows.labels) expect(ids('boards').has(label.boardId)).toBe(true)
  for (const item of rows.checklistItems) expect(ids('cards').has(item.cardId)).toBe(true)
  for (const card of rows.cards) {
    expect(columnBoard.get(card.columnId)).toBe(card.boardId)
    for (const labelId of card.labelIds as string[])
      expect(labelBoard.get(labelId)).toBe(card.boardId)
  }
}

describe.each(SAVED_CASES)('importing over %i saved board(s)', (_count, savedNames, title) => {
  beforeEach(async () => {
    database = await startBackupTest()
    await seedSavedBoards(database, savedNames)
  })

  afterEach(async () => {
    await endBackupTest(database)
  })

  it('test_AC_4_dialog_asks_with_both_counts_and_explains_the_loss', async () => {
    await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')

    pickImportFile(toLanesExportText())

    const { dialog, cancelButton, replaceButton } = await findReplaceDialog(title)
    expect(within(dialog).getByRole('heading', { name: title })).toBeVisible()
    expect(dialog).toHaveAccessibleDescription(expect.stringContaining(BODY))
    expect(within(dialog).getByText('Tip: export first to keep a copy.')).toBeVisible()
    await waitFor(() => expect(cancelButton).toHaveFocus())
    expect(replaceButton).toBeEnabled()
  })

  it('test_AC_4_cancel_changes_nothing_and_the_same_file_asks_again', async () => {
    const importButton = await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')
    const before = await readLanesTablesSnapshot(database)

    pickImportFile(toLanesExportText())
    fireEvent.click((await findReplaceDialog(title)).cancelButton)

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await readLanesTablesSnapshot(database)).toEqual(before)
    expect(screen.getByRole('heading', { level: 2, name: 'Old A' })).toBeVisible()
    await waitFor(() => expect(importButton).toHaveFocus())
    const alertTexts = screen.queryAllByRole('alert').map((alert) => alert.textContent?.trim())
    expect(alertTexts.filter(Boolean)).toEqual([])

    pickImportFile(toLanesExportText())
    expect((await findReplaceDialog(title)).dialog).toBeVisible()
  })

  it('test_AC_4_the_file_input_is_reset_after_each_pick', async () => {
    await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')
    const readResets = countImportInputResets()

    pickImportFile(toLanesExportText())
    fireEvent.click((await findReplaceDialog(title)).cancelButton)
    await waitFor(() => expect(readResets()).toBeGreaterThanOrEqual(1))
    const resetsAfterFirstPick = readResets()

    pickImportFile(toLanesExportText())
    await findReplaceDialog(title)
    await waitFor(() => expect(readResets()).toBeGreaterThan(resetsAfterFirstPick))
  })

  it('test_AC_4_replace_after_a_cancel_leaves_only_the_file_rows', async () => {
    await renderLanesAppForBackup(database)
    await findShownOpenBoard('Old A')
    pickImportFile(toLanesExportText())
    fireEvent.click((await findReplaceDialog(title)).cancelButton)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    pickImportFile(toLanesExportText())
    fireEvent.click((await findReplaceDialog(title)).replaceButton)
    await findShownOpenBoard('Launch plan')

    const rows = await readLanesTablesSnapshot(database)
    const allRows = Object.values(rows).flat()
    expect(allRows.filter((row) => String(row.id ?? row.value).startsWith('saved-'))).toEqual([])
    const boardsInOrder = [...rows.boards].sort((a, b) => Number(a.position) - Number(b.position))
    expect(boardsInOrder.map((board) => board.name)).toEqual(['Launch plan', 'Away day'])
    for (const [table, count] of Object.entries(TWO_BOARD_ROW_COUNTS)) {
      expect({ table, count: rows[table].length }).toEqual({ table, count })
    }
    await expectNoOrphanRows()
  })
})
