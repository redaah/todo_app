import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useBoardLabels } from './board-labels-context'
import { readLabelColourStyle } from './label-colour-names'
import { NewLabelFields } from './new-label-fields'
import styles from './label-picker.module.css'

/**
 * The card editor's "Labels" group: one chip-style checkbox per label of the open board (name
 * order) and the "New label" fields. Ticking only changes the editor's draft. After a label is
 * created, focus moves to its checkbox as soon as the live label list shows it.
 */
export function CardLabelPicker(props: {
  selectedLabelIds: readonly string[]
  onToggleLabel: (labelId: string) => void
}): ReactNode {
  const { labels } = useBoardLabels()
  const [labelIdToFocus, setLabelIdToFocus] = useState<string | null>(null)
  const checkboxRefs = useRef(new Map<string, HTMLInputElement>())

  useEffect(() => {
    if (labelIdToFocus === null) return
    const checkbox = checkboxRefs.current.get(labelIdToFocus)
    if (checkbox === undefined) return
    checkbox.focus()
    setLabelIdToFocus(null)
  }, [labelIdToFocus, labels])

  return (
    <fieldset className={styles.labels}>
      <legend className={styles.legend}>Labels</legend>
      {labels.length === 0 ? (
        <p className={styles.emptyText}>No labels on this board yet. Create one below.</p>
      ) : (
        <div className={styles.attachList}>
          {labels.map((label) => {
            const isSelected = props.selectedLabelIds.includes(label.id)
            return (
              <label
                key={label.id}
                className={styles.labelChip}
                style={readLabelColourStyle(label.colour)}
                data-selected={isSelected || undefined}
              >
                <input
                  ref={(checkbox) => {
                    if (checkbox === null) checkboxRefs.current.delete(label.id)
                    else checkboxRefs.current.set(label.id, checkbox)
                  }}
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => props.onToggleLabel(label.id)}
                />
                <span className={styles.labelName} title={label.name}>
                  {label.name}
                </span>
              </label>
            )
          })}
        </div>
      )}
      <NewLabelFields onCreated={setLabelIdToFocus} />
    </fieldset>
  )
}
