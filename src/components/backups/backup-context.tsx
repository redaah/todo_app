import { createContext, useContext, type ReactNode } from 'react'
import { ConfirmDialog } from '../../services/dialogs'
import { REPLACE_BODY_TEXT, REPLACE_TIP_TEXT } from './backup-copy'
import styles from './backups.module.css'
import type { LanesExportRules } from './lanes-export-format'
import { useBackupTransferState, type BackupTransfer } from './use-backup-transfer'

const BackupContext = createContext<BackupTransfer | null>(null)

/** Export and import state shared by the buttons, the message bar and the dialog. */
export function useBackupTransfer(): BackupTransfer {
  const value = useContext(BackupContext)
  if (value === null) throw new Error('useBackupTransfer needs a BackupProvider')
  return value
}

/**
 * Holds the backup state for everything inside it and shows the Replace dialog while an
 * import waits for an answer. `rules` are the F1–F9 checks the import applies.
 */
export function BackupProvider(props: { rules: LanesExportRules; children: ReactNode }): ReactNode {
  const transfer = useBackupTransferState(props.rules)
  const { pendingQuestion } = transfer

  return (
    <BackupContext.Provider value={transfer}>
      {props.children}
      {pendingQuestion !== null && (
        <ConfirmDialog
          title={pendingQuestion}
          message={
            <>
              <p className={styles.dialogBody}>{REPLACE_BODY_TEXT}</p>
              <p className={styles.dialogTip}>{REPLACE_TIP_TEXT}</p>
            </>
          }
          confirmLabel="Replace"
          tone="danger"
          busy={transfer.isReplacing}
          onConfirm={() => void transfer.confirmReplacement()}
          onCancel={transfer.cancelReplacement}
        />
      )}
    </BackupContext.Provider>
  )
}
