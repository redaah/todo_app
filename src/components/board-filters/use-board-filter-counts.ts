import { useCallback } from 'react'
import {
  readBoardColumnsAndCards,
  useLiveDatabaseQuery,
  type LanesDatabase,
} from '../../services/database'
import {
  filterBoardCards,
  type BoardCardFilter,
  type BoardCardFilterContext,
} from './board-card-filter-rule'

export interface BoardFilterCounts {
  shown: number
  total: number
}

/**
 * How many of the board's saved cards match the filter, and how many there are, live from the
 * database. Null while loading.
 */
export function useBoardFilterCounts(
  boardId: string,
  filter: BoardCardFilter,
  context: BoardCardFilterContext,
): BoardFilterCounts | null {
  const readBoardRows = useCallback(
    (database: LanesDatabase) => readBoardColumnsAndCards(database, boardId),
    [boardId],
  )
  const rows = useLiveDatabaseQuery(readBoardRows, [boardId])
  if (rows === undefined) return null
  return {
    shown: filterBoardCards(rows.cards, filter, context).length,
    total: rows.cards.length,
  }
}
