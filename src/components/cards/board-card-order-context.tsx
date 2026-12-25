import { createContext, useContext, useId, useState, type ReactNode } from 'react'
import type { Card, Column } from '../../services/database'
import { useRegisterBoardDragKind } from '../../services/drag-and-drop'
import { createCardDragAnnouncements } from './card-drag-announcements'
import type { CardIdsByColumn } from './card-order-preview'
import { CardDragPreview } from './card-tile-face'
import { useBoardCardOrder } from './use-board-card-order'

const CARD_MOVE_INSTRUCTIONS =
  'To move a card, press Space. Use the up and down arrow keys to move it within a column, ' +
  'and the left and right arrow keys to move it to another column. ' +
  'Press Space or Enter to drop it, or Escape to cancel.'

interface BoardCardOrderContextValue {
  shownOrder: CardIdsByColumn
  cardsById: ReadonlyMap<string, Card>
  instructionsId: string
}

const BoardCardOrderContext = createContext<BoardCardOrderContextValue | null>(null)

export interface BoardCardOrderProviderProps {
  cards: Card[]
  /** The board's columns: their names are said when a card moves. */
  columns: Column[]
  children: ReactNode
}

/**
 * Holds the board's live card order and joins the board's drag area as the 'card' kind
 * (overlay, announcements). Renders the hidden card move instructions and the hidden status
 * that says "Couldn't save. Try again." when a move fails. Render inside BoardDragContext.
 */
export function BoardCardOrderProvider(props: BoardCardOrderProviderProps): ReactNode {
  const { shownOrder, saveErrorMessage, places } = useBoardCardOrder(props.cards, props.columns)
  const instructionsId = useId()
  const [announcements] = useState(() => createCardDragAnnouncements(places))
  const cardsById = new Map(props.cards.map((card) => [card.id, card]))
  useRegisterBoardDragKind('card', {
    announcements,
    renderDragOverlay: (item) => {
      const card = cardsById.get(item.itemId)
      return card === undefined ? null : <CardDragPreview card={card} />
    },
  })

  return (
    <BoardCardOrderContext value={{ shownOrder, cardsById, instructionsId }}>
      <div id={instructionsId} hidden>
        {CARD_MOVE_INSTRUCTIONS}
      </div>
      <div role="status" className="visually-hidden">
        {saveErrorMessage ?? ''}
      </div>
      {props.children}
    </BoardCardOrderContext>
  )
}

/** A column's cards in the order shown (drag preview included); saved order without a provider. */
export function useColumnCardsInOrder(columnId: string, cardsInColumn: Card[]): Card[] {
  const context = useContext(BoardCardOrderContext)
  if (context === null) return [...cardsInColumn].sort((a, b) => a.position - b.position)
  const idsInColumn = context.shownOrder.get(columnId) ?? []
  return idsInColumn.flatMap((id) => context.cardsById.get(id) ?? [])
}

/** The id of the hidden card move instructions, for a tile's aria-describedby. */
export function useCardMoveInstructionsId(): string | undefined {
  return useContext(BoardCardOrderContext)?.instructionsId
}
