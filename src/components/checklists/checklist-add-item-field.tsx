import { useId, useState, type ReactNode, type RefObject } from 'react'
import { validateChecklistItemText } from './checklist-item-rules'
import styles from './checklists.module.css'

/**
 * "Checklist item" field and "Add item" button (not a form: forms cannot nest in the editor's).
 * Enter adds the item and never saves the card. Bad text shows the length error and keeps what
 * was typed; a saved item clears the field and keeps focus on it.
 */
export function ChecklistAddItemField({
  fieldRef,
  onAdd,
  onClearSaveError,
}: {
  fieldRef: RefObject<HTMLInputElement | null>
  /** Saves the trimmed text; resolves true when it was saved. */
  onAdd: (text: string) => Promise<boolean>
  /** Called on every edit and refused add: the save error goes (one alert at a time). */
  onClearSaveError: () => void
}): ReactNode {
  const [text, setText] = useState('')
  const [lengthError, setLengthError] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const fieldId = useId()
  const errorId = useId()

  async function addItem(): Promise<void> {
    if (isAdding) return
    const checkedText = validateChecklistItemText(text)
    if (!checkedText.ok) {
      onClearSaveError()
      setLengthError(checkedText.error.message)
      fieldRef.current?.focus()
      return
    }
    setIsAdding(true)
    const submittedText = text
    const wasAdded = await onAdd(checkedText.value)
    setIsAdding(false)
    if (wasAdded) setText((current) => (current === submittedText ? '' : current))
    fieldRef.current?.focus()
  }

  return (
    <div className={styles.addItem}>
      <div className={styles.addRow}>
        <label htmlFor={fieldId} className="visually-hidden">
          Checklist item
        </label>
        <input
          ref={fieldRef}
          id={fieldId}
          className={styles.addInput}
          value={text}
          placeholder="Add an item"
          autoComplete="off"
          aria-invalid={lengthError === null ? undefined : true}
          aria-describedby={lengthError === null ? undefined : errorId}
          onChange={(event) => {
            setText(event.target.value)
            setLengthError(null)
            onClearSaveError()
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            event.preventDefault()
            void addItem()
          }}
        />
        <button
          type="button"
          className={styles.addButton}
          disabled={isAdding}
          aria-busy={isAdding || undefined}
          onClick={() => void addItem()}
        >
          <span aria-hidden="true">+</span>
          Add item
        </button>
      </div>
      {lengthError !== null && (
        <p id={errorId} role="alert" className={styles.error}>
          {lengthError}
        </p>
      )}
    </div>
  )
}
