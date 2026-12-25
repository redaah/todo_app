import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { addColumnToBoard, useLanesDatabase } from '../../services/database'
import { validateColumnName } from './column-name-rules'
import { COLUMN_SAVE_FAILED_MESSAGE } from './column-rename-form'
import styles from './column-forms.module.css'

/** Marks the add field, so the view can focus it after a delete or the first add. */
export const ADD_COLUMN_FIELD_ATTRIBUTE = 'data-add-column-field'

/**
 * Adds a column at the end of the board. A refused name keeps the typed text and the focus;
 * after an add the field is emptied and keeps the focus. `isPrimary` in the empty state.
 */
export function AddColumnForm(props: {
  boardId: string
  isPrimary: boolean
  className: string
  onAdded: () => void
}): ReactNode {
  const database = useLanesDatabase()
  const nameFieldRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const fieldId = useId()
  const errorId = useId()

  async function submitColumn(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (isSaving) return
    nameFieldRef.current?.focus()
    const checkedName = validateColumnName(name)
    if (!checkedName.ok) {
      setErrorMessage(checkedName.error.message)
      return
    }
    setIsSaving(true)
    try {
      await addColumnToBoard(database, props.boardId, checkedName.value)
      setName('')
      setErrorMessage(null)
      props.onAdded()
    } catch {
      setErrorMessage(COLUMN_SAVE_FAILED_MESSAGE)
    } finally {
      setIsSaving(false)
    }
  }

  const fieldProps = { [ADD_COLUMN_FIELD_ATTRIBUTE]: '' }
  return (
    <form noValidate className={props.className} onSubmit={(event) => void submitColumn(event)}>
      <label className={styles.fieldLabel} htmlFor={fieldId}>
        Column name
      </label>
      <input
        ref={nameFieldRef}
        id={fieldId}
        className={styles.textInput}
        value={name}
        autoComplete="off"
        aria-invalid={errorMessage === null ? undefined : true}
        aria-describedby={errorMessage === null ? undefined : errorId}
        {...fieldProps}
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
      <button
        type="submit"
        className={`${props.isPrimary ? styles.primaryButton : styles.secondaryButton} ${styles.addButton}`}
        disabled={isSaving}
      >
        <span aria-hidden="true">+</span>
        Add column
      </button>
    </form>
  )
}
