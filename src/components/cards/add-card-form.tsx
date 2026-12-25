import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { addCardToColumn, useLanesDatabase } from '../../services/database'
import { validateCardTitle } from './card-title-rules'
import { CARD_SAVE_FAILED_MESSAGE } from './use-board-card-order'
import styles from './column-card-list.module.css'

/**
 * Adds a card at the end of a column (the column footer). A refused title keeps the typed
 * text and the focus; after an add the field is emptied and keeps the focus.
 */
export function AddCardForm(props: { columnId: string; onAdded: () => void }): ReactNode {
  const database = useLanesDatabase()
  const titleFieldRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const fieldId = useId()
  const errorId = useId()

  async function submitCard(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (isSaving) return
    titleFieldRef.current?.focus()
    const checkedTitle = validateCardTitle(title)
    if (!checkedTitle.ok) {
      setErrorMessage(checkedTitle.error.message)
      return
    }
    setIsSaving(true)
    try {
      await addCardToColumn(database, props.columnId, checkedTitle.value)
      setTitle('')
      setErrorMessage(null)
      props.onAdded()
    } catch (error) {
      console.error('Adding the card failed', error)
      setErrorMessage(CARD_SAVE_FAILED_MESSAGE)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form noValidate className={styles.addForm} onSubmit={(event) => void submitCard(event)}>
      <div className={styles.addRow}>
        <label className="visually-hidden" htmlFor={fieldId}>
          Card title
        </label>
        <input
          ref={titleFieldRef}
          id={fieldId}
          className={styles.titleInput}
          value={title}
          placeholder="Add a card"
          autoComplete="off"
          aria-invalid={errorMessage === null ? undefined : true}
          aria-describedby={errorMessage === null ? undefined : errorId}
          onChange={(event) => {
            setTitle(event.target.value)
            setErrorMessage(null)
          }}
        />
        <button
          type="submit"
          className={styles.addButton}
          disabled={isSaving}
          aria-busy={isSaving ? true : undefined}
        >
          <span aria-hidden="true">+</span>
          Add card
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
