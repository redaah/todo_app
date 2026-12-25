import { useEffect, useRef, type ReactNode } from 'react'
import type { Card, Column } from '../../services/database'
import {
  SortableContext,
  toBoardDragId,
  useBoardDropZone,
  useIsInsideBoardDragOverlay,
  verticalListSortingStrategy,
} from '../../services/drag-and-drop'
import { AddCardForm } from './add-card-form'
import { useColumnCardsInOrder } from './board-card-order-context'
import { StaticCardTile } from './card-tile-face'
import { SortableCardTile } from './sortable-card-tile'
import styles from './column-card-list.module.css'

export interface ColumnCardListProps {
  column: Column
  cardsInColumn: Card[]
  /** False hides the card (no `<li>`); a board filter decides. */
  isCardShown: (card: Card) => boolean
  /** Set while a board filter is active: card moves are blocked and each try calls it. */
  onBlockedCardMove: (() => void) | null
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

function NoCardsBox(): ReactNode {
  return <div className={styles.noCards}>No cards yet</div>
}

/** The cards of a lifted column copy: plain tiles, no drop targets, no form. */
function StaticColumnCardList(props: ColumnCardListProps): ReactNode {
  const cards = [...props.cardsInColumn]
    .sort((a, b) => a.position - b.position)
    .filter(props.isCardShown)
  return (
    <div className={styles.list}>
      <ol className={styles.cards} aria-label={`Cards in ${props.column.name}`}>
        {cards.map((card) => (
          <StaticCardTile key={card.id} card={card} columnId={props.column.id} />
        ))}
      </ol>
      {cards.length === 0 && props.onBlockedCardMove === null && <NoCardsBox />}
    </div>
  )
}

/**
 * A column body: the scrolling card list (always a drop zone for cards, "No cards yet" while
 * it shows no card, drag preview included) and the add-card form pinned below it. Cards a
 * board filter hides are left out; while filtering, "No cards yet" is never drawn.
 */
function SortableColumnCardList(props: ColumnCardListProps): ReactNode {
  const { column } = props
  const shownCards = useColumnCardsInOrder(column.id, props.cardsInColumn).filter(props.isCardShown)
  const listRef = useRef<HTMLDivElement>(null)
  const scrollToEndAfterAdd = useRef(false)
  const { setNodeRef } = useBoardDropZone(
    { kind: 'card-list', itemId: column.id, label: column.name, parentId: column.boardId },
    ['card'],
  )

  useEffect(() => {
    if (!scrollToEndAfterAdd.current) return
    scrollToEndAfterAdd.current = false
    const list = listRef.current
    if (list === null || typeof list.scrollTo !== 'function') return // jsdom has no scrollTo
    list.scrollTo({ top: list.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [shownCards.length])

  return (
    <>
      <div
        ref={(element) => {
          listRef.current = element
          setNodeRef(element)
        }}
        className={styles.list}
      >
        <SortableContext
          id={column.id}
          items={shownCards.map((card) => toBoardDragId('card', card.id))}
          strategy={verticalListSortingStrategy}
        >
          <ol className={styles.cards} aria-label={`Cards in ${column.name}`}>
            {shownCards.map((card) => (
              <SortableCardTile
                key={card.id}
                card={card}
                columnId={column.id}
                onBlockedCardMove={props.onBlockedCardMove}
              />
            ))}
          </ol>
        </SortableContext>
        {shownCards.length === 0 && props.onBlockedCardMove === null && <NoCardsBox />}
      </div>
      <AddCardForm
        columnId={column.id}
        onAdded={() => {
          scrollToEndAfterAdd.current = true
        }}
      />
    </>
  )
}

/** A column's cards: sortable tiles on the board, plain tiles inside a lifted column copy. */
export function ColumnCardList(props: ColumnCardListProps): ReactNode {
  const isInsideDragOverlay = useIsInsideBoardDragOverlay()
  return isInsideDragOverlay ? (
    <StaticColumnCardList {...props} />
  ) : (
    <SortableColumnCardList {...props} />
  )
}
