import { useId, useRef, type KeyboardEvent, type ReactNode, type SyntheticEvent } from 'react'
import styles from './dialog-shell.module.css'
import { useModalDialog } from './use-modal-dialog'

const ignoreEscapeEventProps = {
  onCancel: (event: SyntheticEvent<HTMLDialogElement>) => event.preventDefault(),
  onKeyDown: (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'Escape') event.preventDefault()
  },
}

export interface ConfirmDialogProps {
  title: string
  message: ReactNode
  confirmLabel: string
  cancelLabel?: string
  /** Colour of the confirm button. Every confirm so far deletes something, so 'danger' is the default. */
  tone?: 'danger' | 'primary'
  /** While true both buttons are disabled, confirm is aria-busy and Escape is ignored. */
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * An in-page confirm dialog. Mount it only while it is open: focus starts on Cancel.
 * Cancel and Escape call onCancel and return focus to the opener; after onConfirm the
 * caller moves focus. While `busy`, nothing closes the dialog.
 */
export function ConfirmDialog(props: ConfirmDialogProps): ReactNode {
  const cancelButtonRef = useRef<HTMLButtonElement>(null)
  const { dialogRef, cancelDialog, dialogEventProps } = useModalDialog(
    props.onCancel,
    cancelButtonRef,
  )
  const titleId = useId()
  const messageId = useId()
  const busy = props.busy ?? false
  const eventProps = busy ? ignoreEscapeEventProps : dialogEventProps
  const confirmClassName = props.tone === 'primary' ? styles.primaryButton : styles.dangerButton

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      {...eventProps}
    >
      <h2 id={titleId} className={styles.title}>
        {props.title}
      </h2>
      <div id={messageId} className={styles.message}>
        {props.message}
      </div>
      <div className={styles.footer}>
        <button
          ref={cancelButtonRef}
          type="button"
          className={styles.secondaryButton}
          disabled={busy}
          onClick={cancelDialog}
        >
          {props.cancelLabel ?? 'Cancel'}
        </button>
        <button
          type="button"
          className={confirmClassName}
          disabled={busy}
          aria-busy={busy || undefined}
          onClick={props.onConfirm}
        >
          {props.confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
