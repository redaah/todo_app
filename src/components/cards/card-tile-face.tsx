import { createContext, useContext, type ReactNode } from 'react'
import type { Card } from '../../services/database'
import styles from './card-tile.module.css'

/** Draws a card's label chips, plus hidden "Labels: …" text with id `textId` (lanes-app passes it). */
export type RenderCardLabels = (labelIds: string[], textId?: string) => ReactNode

/** Ids of the tile's hidden due text, visible "Overdue" badge and hidden progress text. */
export interface CardMetaTextIds {
  dueTextId?: string
  overdueId?: string
  progressTextId?: string
}

/** Draws a card's due date and checklist progress for the column it is drawn in. */
export type RenderCardMeta = (
  card: Card,
  displayColumnId: string,
  textIds: CardMetaTextIds,
) => ReactNode

const CardTileLabelsContext = createContext<RenderCardLabels | null>(null)
const CardTileMetaContext = createContext<RenderCardMeta | null>(null)

/** Gives every tile on the board (drag overlay included) its label row. */
export function CardTileLabelsProvider(props: {
  renderCardLabels: RenderCardLabels
  children: ReactNode
}): ReactNode {
  return (
    <CardTileLabelsContext value={props.renderCardLabels}>{props.children}</CardTileLabelsContext>
  )
}

/** Gives every tile on the board (drag overlay included) its meta row (due date, progress). */
export function CardTileMetaProvider(props: {
  renderCardMeta: RenderCardMeta
  children: ReactNode
}): ReactNode {
  return <CardTileMetaContext value={props.renderCardMeta}>{props.children}</CardTileMetaContext>
}

/**
 * What a card tile shows: the label row (when the card has labels), its title as plain text,
 * up to 4 lines (the full title in the tooltip), then the meta row (hidden when empty).
 * `displayColumnId` is the column the tile is drawn in (it leads the saved one after a drop).
 */
export function CardTileFace(props: {
  card: Card
  displayColumnId?: string
  titleId?: string
  labelsTextId?: string
  metaTextIds?: CardMetaTextIds
}): ReactNode {
  const renderCardLabels = useContext(CardTileLabelsContext)
  const renderCardMeta = useContext(CardTileMetaContext)
  const { card } = props
  return (
    <>
      {renderCardLabels?.(card.labelIds, props.labelsTextId)}
      <span id={props.titleId} className={styles.title} title={card.title}>
        {card.title}
      </span>
      {renderCardMeta !== null && (
        <span className={styles.metaRow}>
          {renderCardMeta(card, props.displayColumnId ?? card.columnId, props.metaTextIds ?? {})}
        </span>
      )}
    </>
  )
}

/** The lifted copy of a card drawn in the drag overlay (hidden from screen readers). */
export function CardDragPreview(props: { card: Card }): ReactNode {
  return (
    <div className={`${styles.tile} ${styles.lifted}`}>
      <CardTileFace card={props.card} />
    </div>
  )
}

/** A card drawn without drag behaviour: inside a lifted column copy. */
export function StaticCardTile(props: { card: Card; columnId: string }): ReactNode {
  return (
    <li className={styles.item}>
      <div className={styles.tile}>
        <CardTileFace card={props.card} displayColumnId={props.columnId} />
      </div>
    </li>
  )
}
