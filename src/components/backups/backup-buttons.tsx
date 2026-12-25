import { useEffect, useRef, type ChangeEvent, type ReactNode } from 'react'
import { useBackupTransfer } from './backup-context'
import styles from './backups.module.css'

function TransferIcon(props: { direction: 'down' | 'up' }): ReactNode {
  const arrow =
    props.direction === 'down' ? 'M8 2v8M4.5 6.5 8 10l3.5-3.5' : 'M8 10V2M4.5 5.5 8 2l3.5 3.5'
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
      <path d={`${arrow}M3 13h10`} />
    </svg>
  )
}

/**
 * "Export" (hidden with no boards) and "Import" for the top bar, plus the hidden file input.
 * Moves focus as the backup state asks: to "Import", or to a new board's heading through
 * the shell's `focusBoardHeading`.
 */
export function BackupButtons(props: {
  hasBoards: boolean
  focusBoardHeading: (boardId: string) => void
}): ReactNode {
  const transfer = useBackupTransfer()
  const { focusRequest, clearFocusRequest } = transfer
  const { focusBoardHeading } = props
  const exportButtonRef = useRef<HTMLButtonElement>(null)
  const importButtonRef = useRef<HTMLButtonElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (focusRequest === null) return
    if (focusRequest.target === 'import') importButtonRef.current?.focus()
    else focusBoardHeading(focusRequest.boardId)
    clearFocusRequest()
  }, [focusRequest, clearFocusRequest, focusBoardHeading])

  async function exportAndKeepFocus(): Promise<void> {
    const hadFocus = document.activeElement === exportButtonRef.current
    await transfer.exportBackup()
    if (hadFocus) exportButtonRef.current?.focus()
  }

  function importPickedFile(event: ChangeEvent<HTMLInputElement>): void {
    const pickedFile = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (pickedFile !== undefined) void transfer.importFile(pickedFile)
  }

  return (
    <div className={styles.buttons}>
      {props.hasBoards && (
        <button
          ref={exportButtonRef}
          type="button"
          className={styles.ghostButton}
          title="Export"
          disabled={transfer.isExporting}
          aria-busy={transfer.isExporting || undefined}
          onClick={() => void exportAndKeepFocus()}
        >
          <TransferIcon direction="down" />
          <span className={styles.buttonText}>Export</span>
        </button>
      )}
      <button
        ref={importButtonRef}
        type="button"
        className={styles.ghostButton}
        title="Import"
        disabled={transfer.isReadingFile}
        aria-busy={transfer.isReadingFile || undefined}
        onClick={() => fileInputRef.current?.click()}
      >
        <TransferIcon direction="up" />
        <span className={styles.buttonText}>Import</span>
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        data-testid="import-file-input"
        onChange={importPickedFile}
      />
    </div>
  )
}
