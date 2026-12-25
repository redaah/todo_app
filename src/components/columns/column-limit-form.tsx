import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { updateColumnSettings, useLanesDatabase, type Column } from '../../services/database'
import { validateColumnCardLimit } from './column-card-limit-rules'
import { COLUMN_SAVE_FAILED_MESSAGE } from './column-rename-form'
import styles from './column-forms.module.css'

/**
 * The 'Set limit' panel under the header. A text field (so '2.5' or 'abc' reach the rule),
 * prefilled with the limit or empty. Empty saves no limit. Enter saves, Escape cancels.
 */
export function ColumnLimitForm(props: {
  column: Column
  onSaved: () => void
  onCancel: () => void
}): ReactNode {
  const database = useLanesDatabase()
  const limitFieldRef = useRef<HTMLInputElement>(null)
  const [limitText, setLimitText] = useState(props.column.cardLimit?.toString() ?? '')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const fieldId = useId()
  const hintId = useId()
  const errorId = useId()

  useEffect(() => {
    limitFieldRef.current?.focus()
    limitFieldRef.current?.select()
  }, [])

  async function submitLimit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (isSaving) return
    const checkedLimit = validateColumnCardLimit(limitText)
    if (!checkedLimit.ok) {
      setErrorMessage(checkedLimit.error.message)
      limitFieldRef.current?.focus()
      return
    }
    setIsSaving(true)
    try {
      await updateColumnSettings(database, props.column.id, { cardLimit: checkedLimit.value })
      props.onSaved()
    } catch {
      setErrorMessage(COLUMN_SAVE_FAILED_MESSAGE)
      setIsSaving(false)
      limitFieldRef.current?.focus()
    }
  }

  return (
    <form
      noValidate
      className={styles.limitForm}
      onSubmit={(event) => void submitLimit(event)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        props.onCancel()
      }}
    >
      <label className={styles.fieldLabel} htmlFor={fieldId}>
        Card limit
      </label>
      <div className={styles.buttonRow}>
        <input
          ref={limitFieldRef}
          id={fieldId}
          className={`${styles.textInput} ${styles.limitInput}`}
          type="text"
          inputMode="numeric"
          value={limitText}
          autoComplete="off"
          aria-invalid={errorMessage === null ? undefined : true}
          aria-describedby={errorMessage === null ? hintId : `${hintId} ${errorId}`}
          onChange={(event) => {
            setLimitText(event.target.value)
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
      <p id={hintId} className={styles.fieldHint}>
        Leave empty for no limit.
      </p>
    </form>
  )
}
