import type { ReactNode } from 'react'
import { dialogShellStyles } from '../../services/dialogs'
import styles from './card-editor.module.css'

export interface CardEditorFooterProps {
  /** "Couldn't save. Try again." after a failed write, else null. */
  saveError: string | null
  isSaving: boolean
  onCancel: () => void
}

/** The editor's sticky footer: the save failure line, "Cancel" and "Save" (the submit button). */
export function CardEditorFooter(props: CardEditorFooterProps): ReactNode {
  return (
    <div className={styles.footer}>
      {props.saveError !== null && (
        <p role="alert" className={styles.saveError}>
          <span aria-hidden="true">! </span>
          {props.saveError}
        </p>
      )}
      <button
        type="button"
        className={`${dialogShellStyles.secondaryButton} ${styles.footerButton}`}
        onClick={props.onCancel}
      >
        Cancel
      </button>
      <button
        type="submit"
        className={`${dialogShellStyles.primaryButton} ${styles.footerButton}`}
        disabled={props.isSaving}
        aria-busy={props.isSaving ? true : undefined}
      >
        Save
      </button>
    </div>
  )
}
