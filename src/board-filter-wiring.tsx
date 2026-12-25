import { useCallback, type ReactNode } from 'react'
import { BoardFilterBar, BoardFilterProvider, useBoardFilter } from './components/board-filters'
import { ColumnCardList, type ColumnCardListProps } from './components/cards'
import { isCardOverdue, useBoardDueDates } from './components/due-dates'
import { useBoardLabels } from './components/labels'
import type { Card } from './services/database'

/**
 * The board filter for the open board, fed today and F9's overdue rule. Keyed by board id, so
 * opening another board starts with no filter. Render inside the labels and due-dates providers.
 */
export function WiredBoardFilterProvider(props: {
  boardId: string
  children: ReactNode
}): ReactNode {
  const { today, lastColumnId } = useBoardDueDates()
  const isOpenBoardCardOverdue = useCallback(
    (card: Card) => isCardOverdue(card, lastColumnId, today),
    [lastColumnId, today],
  )
  return (
    <BoardFilterProvider
      key={props.boardId}
      boardId={props.boardId}
      today={today}
      isCardOverdue={isOpenBoardCardOverdue}
    >
      {props.children}
    </BoardFilterProvider>
  )
}

/** The filter bar with the open board's labels (sorted by name). */
export function WiredBoardFilterBar(): ReactNode {
  const { labels } = useBoardLabels()
  return <BoardFilterBar labels={labels} />
}

/** A column's cards with the filter applied: hidden cards left out, moves blocked while active. */
export function FilteredColumnCardList(
  props: Pick<ColumnCardListProps, 'column' | 'cardsInColumn'>,
): ReactNode {
  const { isActive, isCardShown, reportBlockedCardMove } = useBoardFilter()
  return (
    <ColumnCardList
      column={props.column}
      cardsInColumn={props.cardsInColumn}
      isCardShown={isCardShown}
      onBlockedCardMove={isActive ? reportBlockedCardMove : null}
    />
  )
}
