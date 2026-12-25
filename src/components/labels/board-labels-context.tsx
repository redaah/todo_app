import { createContext, useCallback, useContext, type ReactNode } from 'react'
import {
  readBoardLabels,
  useLiveDatabaseQuery,
  type Label,
  type LanesDatabase,
} from '../../services/database'

interface BoardLabelsValue {
  boardId: string
  labels: Label[]
}

const BoardLabelsContext = createContext<BoardLabelsValue | null>(null)
const NO_LABELS: Label[] = []

/**
 * The open board's labels, live from the database and sorted by name (case ignored), for the
 * tiles, the drag overlay and the card editor alike. Key it by board id.
 */
export function BoardLabelsProvider(props: { boardId: string; children: ReactNode }): ReactNode {
  const { boardId } = props
  const readLabels = useCallback(
    (database: LanesDatabase) => readBoardLabels(database, boardId),
    [boardId],
  )
  const labels = useLiveDatabaseQuery(readLabels, [boardId]) ?? NO_LABELS
  return <BoardLabelsContext value={{ boardId, labels }}>{props.children}</BoardLabelsContext>
}

/** The open board's id and labels ([] while loading). Throws outside BoardLabelsProvider. */
export function useBoardLabels(): BoardLabelsValue {
  const value = useContext(BoardLabelsContext)
  if (value === null) throw new Error('useBoardLabels needs a BoardLabelsProvider')
  return value
}
