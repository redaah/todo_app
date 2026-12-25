import { useCallback, useRef, useState } from 'react'
import {
  countBoards,
  createRowId,
  readAllBoardRows,
  replaceAllBoards,
  useLanesDatabase,
} from '../../services/database'
import { downloadTextFile } from '../../services/file-transfer'
import { formatLocalDate } from '../../services/local-dates'
import {
  EXPORT_DONE_MESSAGE,
  EXPORT_FAILED_MESSAGE,
  IMPORT_FAILED_MESSAGE,
  NOT_LANES_EXPORT_MESSAGE,
  describeBoardReplacement,
  describeImportDone,
} from './backup-copy'
import { buildLanesBackup } from './build-lanes-backup'
import type { LanesExportFile, LanesExportRules } from './lanes-export-format'
import { buildRowsFromLanesExport } from './lanes-export-to-rows'
import { readPickedLanesExport } from './read-picked-lanes-export'

export interface BackupMessage {
  kind: 'error' | 'success'
  text: string
}

/** Where focus goes after an import step: the "Import" button or a new board's heading. */
export type BackupFocusRequest = { target: 'import' } | { target: 'board-heading'; boardId: string }

/**
 * Export and import state for one app. Export: read all rows, build the file, download it.
 * Import: read and check the whole file; ask before replacing saved boards (no question with
 * none); replace in one transaction. Every outcome sets one message and a focus request.
 */
export function useBackupTransferState(rules: LanesExportRules) {
  const database = useLanesDatabase()
  const [message, setMessage] = useState<BackupMessage | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [isReadingFile, setIsReadingFile] = useState(false)
  const [isReplacing, setIsReplacing] = useState(false)
  const [pendingFile, setPendingFile] = useState<LanesExportFile | null>(null)
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null)
  const [focusRequest, setFocusRequest] = useState<BackupFocusRequest | null>(null)
  const replacingRef = useRef(false)
  const dismissMessage = useCallback(() => setMessage(null), [])
  const clearFocusRequest = useCallback(() => setFocusRequest(null), [])

  async function exportBackup(): Promise<void> {
    setMessage(null)
    setIsExporting(true)
    try {
      const { fileName, file } = buildLanesBackup(
        await readAllBoardRows(database),
        formatLocalDate(new Date()),
      )
      downloadTextFile(fileName, JSON.stringify(file, null, 2), 'application/json')
      setMessage({ kind: 'success', text: EXPORT_DONE_MESSAGE })
    } catch {
      setMessage({ kind: 'error', text: EXPORT_FAILED_MESSAGE })
    } finally {
      setIsExporting(false)
    }
  }

  function showImportError(text: string): void {
    setMessage({ kind: 'error', text })
    setFocusRequest({ target: 'import' })
  }

  async function writeReplacement(file: LanesExportFile): Promise<void> {
    try {
      const contents = buildRowsFromLanesExport(file, createRowId)
      await replaceAllBoards(database, contents)
      setMessage({ kind: 'success', text: describeImportDone(contents.length) })
      const firstBoard = contents[0]?.board
      setFocusRequest(
        firstBoard ? { target: 'board-heading', boardId: firstBoard.id } : { target: 'import' },
      )
    } catch (error: unknown) {
      console.error('Replacing the boards failed', error)
      showImportError(IMPORT_FAILED_MESSAGE)
    }
  }

  async function importFile(picked: Blob): Promise<void> {
    setMessage(null)
    setIsReadingFile(true)
    try {
      const checked = await readPickedLanesExport(picked, rules)
      if (!checked.ok) {
        showImportError(NOT_LANES_EXPORT_MESSAGE)
        return
      }
      const savedBoardCount = await countBoards(database)
      if (savedBoardCount === 0) {
        await writeReplacement(checked.value)
        return
      }
      setPendingFile(checked.value)
      setPendingQuestion(describeBoardReplacement(savedBoardCount, checked.value.boards.length))
    } catch (error: unknown) {
      console.error('Checking the saved boards before import failed', error)
      showImportError(IMPORT_FAILED_MESSAGE)
    } finally {
      setIsReadingFile(false)
    }
  }

  /** Replaces every board with the pending file; a second call while one runs is ignored. */
  async function confirmReplacement(): Promise<void> {
    if (replacingRef.current || pendingFile === null) return
    replacingRef.current = true
    setIsReplacing(true)
    try {
      await writeReplacement(pendingFile)
    } finally {
      setPendingFile(null)
      setPendingQuestion(null)
      setIsReplacing(false)
      replacingRef.current = false
    }
  }

  function cancelReplacement(): void {
    setPendingFile(null)
    setPendingQuestion(null)
    setFocusRequest({ target: 'import' })
  }

  return {
    exportBackup,
    importFile,
    confirmReplacement,
    cancelReplacement,
    pendingQuestion,
    message,
    dismissMessage,
    isExporting,
    isReadingFile,
    isReplacing,
    focusRequest,
    requestFocus: setFocusRequest,
    clearFocusRequest,
  }
}

export type BackupTransfer = ReturnType<typeof useBackupTransferState>
