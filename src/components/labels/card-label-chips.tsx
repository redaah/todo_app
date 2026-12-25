import type { ReactNode } from 'react'
import { useBoardLabels } from './board-labels-context'
import { readLabelColourStyle } from './label-colour-names'
import styles from './label-chips.module.css'

/**
 * A card's label row: one coloured chip per attached label, in name order (case ignored),
 * as plain text. Also renders the hidden "Labels: Urgent, Docs" text with id `textId` for the
 * tile's aria-describedby. Renders nothing when the card has no labels.
 */
export function CardLabelChips(props: { labelIds: readonly string[]; textId?: string }): ReactNode {
  const { labels } = useBoardLabels()
  const attachedLabels = labels.filter((label) => props.labelIds.includes(label.id))
  if (attachedLabels.length === 0) return null

  return (
    <>
      <span className={styles.chips}>
        {attachedLabels.map((label) => (
          <span
            key={label.id}
            className={styles.chip}
            data-label-colour={label.colour}
            style={readLabelColourStyle(label.colour)}
            title={label.name}
          >
            {label.name}
          </span>
        ))}
      </span>
      <span id={props.textId} className="visually-hidden">
        {`Labels: ${attachedLabels.map((label) => label.name).join(', ')}`}
      </span>
    </>
  )
}
