import type { ReactNode, Ref } from 'react'
import type { ChecklistItem } from '../../services/database'
import styles from './checklist-item-row.module.css'

function TrashIcon(): ReactNode {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4M6.8 6.5v4.5M9.2 6.5v4.5"
        fill="none"
        stroke="currentColor"
      />
    </svg>
  )
}

/**
 * One checklist item: a checkbox named by the item text exactly (ticking saves at once) and an
 * icon-only `Delete item "{text}"` button (no confirm).
 */
export function ChecklistItemRow({
  item,
  checkboxRef,
  onToggle,
  onDelete,
}: {
  item: ChecklistItem
  checkboxRef: Ref<HTMLInputElement>
  onToggle: () => void
  onDelete: () => void
}): ReactNode {
  const deleteName = `Delete item "${item.text}"`
  return (
    <li className={styles.row}>
      <label className={styles.rowLabel} data-done={item.done || undefined}>
        <input
          ref={checkboxRef}
          type="checkbox"
          className={styles.checkbox}
          checked={item.done}
          onChange={onToggle}
        />
        <span className={styles.itemText}>{item.text}</span>
      </label>
      <button
        type="button"
        className={styles.deleteButton}
        aria-label={deleteName}
        title={deleteName}
        onClick={onDelete}
      >
        <TrashIcon />
      </button>
    </li>
  )
}
