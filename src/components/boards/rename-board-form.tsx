import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { renameBoard, useLanesDatabase, type Board } from '../../services/database'
import { validateBoardName } from './board-name-rules'
import styles from './board-controls.module.css'
import { SAVE_FAILED_MESSAGE } from './new-board-dialog'

/**
 * Inline rename form that takes the board heading's place. Render it with `key={board.id}`
 * so a board switch starts a fresh draft. Enter saves, Escape cancels. A refused name shows
 * an inline alert and keeps the old name everywhere.
 */
export function RenameBoardForm(props: {
  board: Board
  onSaved: () => void
  onCancel: () => void
}): ReactNode {
  const database = useLanesDatabase()
  const nameFieldRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(props.board.name)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const fieldId = useId()
  const errorId = useId()

  useEffect(() => {
    nameFieldRef.current?.focus()
    nameFieldRef.current?.select()
  }, [])

  async function submitRename(event: FormEvent<HTMLFormElement>): Promise<void> {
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
      await renameBoard(database, props.board.id, checkedName.value)
      props.onSaved()
    } catch {
      setErrorMessage(SAVE_FAILED_MESSAGE)
      setIsSaving(false)
      nameFieldRef.current?.focus()
    }
  }

  return (
    <form
      noValidate
      className={styles.renameForm}
      onSubmit={(event) => void submitRename(event)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        props.onCancel()
      }}
    >
      <div className={styles.renameRow}>
        <label className="visually-hidden" htmlFor={fieldId}>
          Board name
        </label>
        <input
          ref={nameFieldRef}
          id={fieldId}
          className={`${styles.textInput} ${styles.renameInput}`}
          value={name}
          autoComplete="off"
          aria-invalid={errorMessage === null ? undefined : true}
          aria-describedby={errorMessage === null ? undefined : errorId}
          onChange={(event) => {
            setName(event.target.value)
            setErrorMessage(null)
          }}
        />
        <button type="submit" className={styles.primaryButton} disabled={isSaving}>
          Save
        </button>
        <button type="button" className={styles.secondaryButton} onClick={props.onCancel}>
          Cancel
        </button>
      </div>
      {errorMessage !== null && (
        <p id={errorId} role="alert" className={styles.fieldError}>
          {errorMessage}
        </p>
      )}
    </form>
  )
}
