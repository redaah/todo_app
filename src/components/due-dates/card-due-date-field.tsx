import { useId, useRef, type ReactNode } from 'react'
import type { LocalDate } from '../../services/local-dates'
import styles from './due-dates.module.css'

/**
 * The card editor's "Due date": a native date input ('YYYY-MM-DD'; empty means no date) and,
 * while a date is set, "Clear due date", which empties the field and focuses it. Only reports
 * changes; the editor draft keeps the value and its one "Save" writes it. Enter never saves.
 */
export function CardDueDateField(props: {
  value: LocalDate | null
  onChange: (value: LocalDate | null) => void
}): ReactNode {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  function clearDueDate(): void {
    props.onChange(null)
    inputRef.current?.focus()
  }

  return (
    <div className={styles.field}>
      <label className={styles.fieldLabel} htmlFor={inputId}>
        Due date
      </label>
      <div className={styles.fieldRow}>
        <input
          ref={inputRef}
          id={inputId}
          type="date"
          className={styles.dateInput}
          value={props.value ?? ''}
          onChange={(event) =>
            props.onChange(event.target.value === '' ? null : event.target.value)
          }
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.preventDefault()
          }}
        />
        {props.value !== null && (
          <button type="button" className={styles.clearButton} onClick={clearDueDate}>
            <span aria-hidden="true">×</span>
            Clear due date
          </button>
        )}
      </div>
    </div>
  )
}
