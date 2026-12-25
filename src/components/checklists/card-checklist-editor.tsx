import { useEffect, useId, useRef, type ReactNode } from 'react'
import type { ChecklistItem } from '../../services/database'
import { ChecklistAddItemField } from './checklist-add-item-field'
import { ChecklistItemRow } from './checklist-item-row'
import { formatChecklistProgressSummary } from './checklist-progress-text'
import { useChecklistItemWrites } from './use-checklist-item-writes'
import styles from './checklists.module.css'

/** Where focus goes once a deleted row is gone: an item's checkbox, or the add field (null). */
interface FocusAfterDelete {
  targetItemId: string | null
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/**
 * The card editor's "Checklist" section. Every add, tick and delete saves at once (Cancel does
 * not undo them). Rows come from the board's checklist state, like the tile behind the dialog.
 */
export function CardChecklistEditor(props: { cardId: string }): ReactNode {
  const writes = useChecklistItemWrites(props.cardId)
  const items = writes.shownItems
  const headingId = useId()
  const fieldRef = useRef<HTMLInputElement>(null)
  const checkboxRefs = useRef(new Map<string, HTMLInputElement>())
  // Set by the handlers, used once the rows have re-rendered (refs: no extra render).
  const focusAfterDeleteRef = useRef<FocusAfterDelete | null>(null)
  const isAddingItemRef = useRef(false)
  const doneCount = items.filter((item) => item.done).length

  useEffect(() => {
    const focusAfterDelete = focusAfterDeleteRef.current
    if (focusAfterDelete === null) return
    focusAfterDeleteRef.current = null
    const { targetItemId } = focusAfterDelete
    const target = targetItemId === null ? fieldRef.current : checkboxRefs.current.get(targetItemId)
    target?.focus()
  }, [items])

  useEffect(() => {
    if (!isAddingItemRef.current) return
    isAddingItemRef.current = false
    const lastCheckbox = [...checkboxRefs.current.values()].at(-1)
    lastCheckbox?.scrollIntoView?.({
      block: 'nearest',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }, [items.length])

  function deleteItem(item: ChecklistItem): void {
    const index = items.findIndex(({ id }) => id === item.id)
    const neighbour = items[index + 1] ?? items[index - 1]
    focusAfterDeleteRef.current = { targetItemId: neighbour?.id ?? null }
    writes.deleteItem(item)
  }

  /** The new row scrolls into view when it arrives. */
  async function addItem(text: string): Promise<boolean> {
    isAddingItemRef.current = true
    const wasAdded = await writes.addItem(text)
    if (!wasAdded) isAddingItemRef.current = false
    return wasAdded
  }

  return (
    <section className={styles.checklist} aria-labelledby={headingId}>
      <div className={styles.header}>
        <h3 id={headingId} className={styles.heading}>
          Checklist
        </h3>
        {items.length > 0 && (
          <span className={styles.summary}>
            {formatChecklistProgressSummary({ done: doneCount, total: items.length })}
          </span>
        )}
      </div>
      <p className={styles.hint}>Checklist changes save right away.</p>
      {items.length === 0 ? (
        <p className={styles.emptyText}>No items yet.</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <ChecklistItemRow
              key={item.id}
              item={item}
              checkboxRef={(checkbox) => {
                if (checkbox === null) checkboxRefs.current.delete(item.id)
                else checkboxRefs.current.set(item.id, checkbox)
              }}
              onToggle={() => writes.toggleItem(item)}
              onDelete={() => deleteItem(item)}
            />
          ))}
        </ul>
      )}
      {writes.saveError !== null && (
        <p role="alert" className={styles.saveError}>
          <span aria-hidden="true">!</span>
          <span>{writes.saveError}</span>
        </p>
      )}
      <ChecklistAddItemField
        fieldRef={fieldRef}
        onAdd={addItem}
        onClearSaveError={writes.clearSaveError}
      />
      <div role="status" className="visually-hidden">
        {writes.statusMessage}
      </div>
    </section>
  )
}
