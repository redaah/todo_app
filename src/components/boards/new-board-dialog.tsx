import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createBoard, useLanesDatabase } from '../../services/database'
import { dialogShellStyles, useModalDialog } from '../../services/dialogs'
import { validateBoardName } from './board-name-rules'
import styles from './board-controls.module.css'

export const SAVE_FAILED_MESSAGE = "Couldn't save. Try again."

/**
 * The New board form dialog. Mount it only while open: 'Board name' starts empty and focused.
 * A refused name or a failed write shows an inline alert and keeps the dialog open.
 * On success the new board is saved as the open board and `onCreated` gets its id.
 */
export function NewBoardDialog(props: {
  onCreated: (boardId: string) => void
  onClose: () => void
}): ReactNode {
  const database = useLanesDatabase()
  const nameFieldRef = useRef<HTMLInputElement>(null)
  const { dialogRef, cancelDialog, dialogEventProps } = useModalDialog(props.onClose, nameFieldRef)
  const [name, setName] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const titleId = useId()
  const errorId = useId()

  async function submitNewBoard(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (isSaving) return
    const checkedName = validateBoardName(name)
    if (!checkedName.ok) {
      setErrorMessage(checkedName.error.message)
      nameFieldRef.current?.focus()
      return
    }
    setIsSaving(true)
    try {
      const board = await createBoard(database, checkedName.value)
      props.onCreated(board.id)
    } catch {
      setErrorMessage(SAVE_FAILED_MESSAGE)
      setIsSaving(false)
      nameFieldRef.current?.focus()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={dialogShellStyles.dialog}
      aria-labelledby={titleId}
      {...dialogEventProps}
    >
      <h2 id={titleId} className={dialogShellStyles.title}>
        New board
      </h2>
      <form noValidate onSubmit={(event) => void submitNewBoard(event)}>
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor={`${titleId}-name`}>
            Board name
          </label>
          <input
            ref={nameFieldRef}
            id={`${titleId}-name`}
            className={styles.textInput}
            value={name}
            autoComplete="off"
            aria-invalid={errorMessage === null ? undefined : true}
            aria-describedby={errorMessage === null ? undefined : errorId}
            onChange={(event) => {
              setName(event.target.value)
              setErrorMessage(null)
            }}
          />
          {errorMessage !== null && (
            <p id={errorId} role="alert" className={styles.fieldError}>
              {errorMessage}
            </p>
          )}
        </div>
        <div className={dialogShellStyles.footer}>
          <button
            type="button"
            className={dialogShellStyles.secondaryButton}
            onClick={cancelDialog}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={dialogShellStyles.primaryButton}
            disabled={isSaving}
            aria-busy={isSaving || undefined}
          >
            Create board
          </button>
        </div>
      </form>
    </dialog>
  )
}
