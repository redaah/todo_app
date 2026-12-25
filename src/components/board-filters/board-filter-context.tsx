import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Card } from '../../services/database'
import type { LocalDate } from '../../services/local-dates'
import {
  EMPTY_BOARD_CARD_FILTER,
  isBoardCardFilterActive,
  matchesBoardCardFilter,
  type BoardCardFilter,
} from './board-card-filter-rule'
import { useBoardFilterCounts, type BoardFilterCounts } from './use-board-filter-counts'

export interface BoardFilterValue {
  filter: BoardCardFilter
  isActive: boolean
  updateFilter(patch: Partial<BoardCardFilter>): void
  clearFilters(): void
  /** Always true while no filter is active. */
  isCardShown(card: Card): boolean
  /** Null while loading. */
  counts: BoardFilterCounts | null
  isMoveHintShown: boolean
  /** Goes up by one on every blocked card move, so the hint can say itself again. */
  blockedMoveCount: number
  reportBlockedCardMove(): void
}

const BoardFilterContext = createContext<BoardFilterValue | null>(null)

/**
 * The open board's filter, held in React only (a reload or another board clears it: key it by
 * board id). Counts come from the board's saved cards; filters never write. The move hint shows
 * after the first blocked card move and goes when the filter ends.
 */
export function BoardFilterProvider(props: {
  boardId: string
  today: LocalDate
  isCardOverdue(card: Card): boolean
  children: ReactNode
}): ReactNode {
  const [filter, setFilter] = useState<BoardCardFilter>(EMPTY_BOARD_CARD_FILTER)
  const [blockedMoveCount, setBlockedMoveCount] = useState(0)
  const context = { today: props.today, isCardOverdue: props.isCardOverdue }
  const counts = useBoardFilterCounts(props.boardId, filter, context)
  const isActive = isBoardCardFilterActive(filter)

  function applyFilter(next: BoardCardFilter): void {
    setFilter(next)
    if (!isBoardCardFilterActive(next)) setBlockedMoveCount(0)
  }

  const value: BoardFilterValue = {
    filter,
    isActive,
    updateFilter: (patch) => applyFilter({ ...filter, ...patch }),
    clearFilters: () => applyFilter(EMPTY_BOARD_CARD_FILTER),
    isCardShown: (card) => !isActive || matchesBoardCardFilter(card, filter, context),
    counts,
    isMoveHintShown: isActive && blockedMoveCount > 0,
    blockedMoveCount,
    reportBlockedCardMove: () => {
      if (isActive) setBlockedMoveCount((count) => count + 1)
    },
  }
  return <BoardFilterContext value={value}>{props.children}</BoardFilterContext>
}

/** The open board's filter. Throws outside BoardFilterProvider. */
export function useBoardFilter(): BoardFilterValue {
  const value = useContext(BoardFilterContext)
  if (value === null) throw new Error('useBoardFilter needs a BoardFilterProvider')
  return value
}
