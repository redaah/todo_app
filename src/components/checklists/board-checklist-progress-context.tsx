import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import {
  readBoardChecklistItems,
  summarizeChecklistProgress,
  useLiveDatabaseQuery,
  type ChecklistItem,
  type ChecklistProgress,
  type LanesDatabase,
} from '../../services/database'
import {
  usePendingChecklistChanges,
  type PendingChecklistChanges,
} from './use-pending-checklist-changes'

const BoardChecklistContext = createContext<PendingChecklistChanges | null>(null)
const NO_ITEMS: ChecklistItem[] = []
const NO_ITEMS_BY_CARD: ReadonlyMap<string, ChecklistItem[]> = new Map()

/**
 * Checklist items of every card on the open board, from one live query, plus the ticks and
 * deletes still being saved. Tiles and the card editor both read from here, so they always
 * agree. Draws nothing until the first read is in, so a tile never shows without its
 * progress. Key it by board id.
 */
export function BoardChecklistProgressProvider(props: {
  boardId: string
  children: ReactNode
}): ReactNode {
  const { boardId } = props
  const readItems = useCallback(
    (database: LanesDatabase) => readBoardChecklistItems(database, boardId),
    [boardId],
  )
  const savedItemsByCardId = useLiveDatabaseQuery(readItems, [boardId])
  const pendingChanges = usePendingChecklistChanges(savedItemsByCardId ?? NO_ITEMS_BY_CARD)
  if (savedItemsByCardId === undefined) return null
  return <BoardChecklistContext value={pendingChanges}>{props.children}</BoardChecklistContext>
}

/** The board's checklist state. Throws outside BoardChecklistProgressProvider. */
export function useBoardChecklist(): PendingChecklistChanges {
  const value = useContext(BoardChecklistContext)
  if (value === null) throw new Error('Checklists need a BoardChecklistProgressProvider')
  return value
}

/** One card's items as the user should see them (position order). */
export function useCardChecklistItems(cardId: string): ChecklistItem[] {
  return useBoardChecklist().shownItemsByCardId.get(cardId) ?? NO_ITEMS
}

/** One card's progress (undefined when it has no items). Throws outside the provider. */
export function useCardChecklistProgress(cardId: string): ChecklistProgress | undefined {
  const items = useBoardChecklist().shownItemsByCardId.get(cardId)
  return useMemo(
    () => (items === undefined ? undefined : summarizeChecklistProgress(items)),
    [items],
  )
}
