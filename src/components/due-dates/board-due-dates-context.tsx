import { createContext, useCallback, useContext, type ReactNode } from 'react'
import {
  readBoardColumnsAndCards,
  useLiveDatabaseQuery,
  type LanesDatabase,
} from '../../services/database'
import { useLocalToday, type LocalDate } from '../../services/local-dates'

interface BoardDueDatesValue {
  today: LocalDate
  /** The open board's last column; null while loading or when the board has no columns. */
  lastColumnId: string | null
}

const BoardDueDatesContext = createContext<BoardDueDatesValue | null>(null)

/**
 * What the overdue rule needs for the open board: today's local day (rolls over at midnight)
 * and the board's last column, live from the database. Key it by board id.
 */
export function BoardDueDatesProvider(props: { boardId: string; children: ReactNode }): ReactNode {
  const { boardId } = props
  const today = useLocalToday()
  const readLastColumnId = useCallback(
    async (database: LanesDatabase) => {
      const { columns } = await readBoardColumnsAndCards(database, boardId)
      return columns.at(-1)?.id ?? null
    },
    [boardId],
  )
  const lastColumnId = useLiveDatabaseQuery(readLastColumnId, [boardId]) ?? null
  return (
    <BoardDueDatesContext value={{ today, lastColumnId }}>{props.children}</BoardDueDatesContext>
  )
}

/** Today and the open board's last column. Throws outside BoardDueDatesProvider. */
export function useBoardDueDates(): BoardDueDatesValue {
  const value = useContext(BoardDueDatesContext)
  if (value === null) throw new Error('useBoardDueDates needs a BoardDueDatesProvider')
  return value
}
