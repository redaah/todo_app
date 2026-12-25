import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { updateColumnSettings, useLanesDatabase, type Column } from '../../services/database'
import { validateColumnName } from './column-name-rules'
import styles from './column-forms.module.css'

export const COLUMN_SAVE_FAILED_MESSAGE = "Couldn't save. Try again."

/**
 * Inline rename in the column header, prefilled and selected. Enter saves the trimmed name,
 * Escape cancels. A refused name shows an alert under the field and keeps the old name.
 */
export function ColumnRenameForm(props: {
  column: Column
  onSaved: () => void
  onCancel: () => void
}): ReactNode {
  const database = useLanesDatabase()
  const nameFieldRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(props.column.name)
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
    const checkedName = validateColumnName(name)
    if (!checkedName.ok) {
      setErrorMessage(checkedName.error.message)
      nameFieldRef.current?.focus()
      return
    }
    setIsSaving(true)
    try {
      await updateColumnSettings(database, props.column.id, { name: checkedName.value })
      props.onSaved()
    } catch {
      setErrorMessage(COLUMN_SAVE_FAILED_MESSAGE)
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
      <label className="visually-hidden" htmlFor={fieldId}>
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
      <div className={styles.buttonRow}>
        <button type="submit" className={styles.primaryButton} disabled={isSaving}>
          Save
        </button>
        <button type="button" className={styles.secondaryButton} onClick={props.onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
