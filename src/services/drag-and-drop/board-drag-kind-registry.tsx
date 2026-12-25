import type { Announcements } from '@dnd-kit/core'
import { createContext, useContext, useLayoutEffect, type ReactNode } from 'react'
import {
  readBoardDragItemData,
  type BoardDragItemData,
  type BoardDragKind,
} from './board-drag-items'

/** What one drag kind (columns, cards) brings to the shared drag area. */
export interface BoardDragKindRegistration {
  /** The lifted copy of a dragged item of this kind, drawn in the one overlay. */
  renderDragOverlay: (item: BoardDragItemData) => ReactNode
  /** What screen readers hear while an item of this kind moves. */
  announcements: Announcements
}

export type BoardDragKindRegistry = Map<BoardDragKind, BoardDragKindRegistration>

export const BoardDragKindRegistryContext = createContext<BoardDragKindRegistry | null>(null)

const BoardDragOverlayContext = createContext(false)

/** Wraps the overlay content, so items inside it draw static copies (no sortable hooks). */
export function BoardDragOverlayScope(props: { children: ReactNode }): ReactNode {
  return <BoardDragOverlayContext value={true}>{props.children}</BoardDragOverlayContext>
}

/** True inside the lifted drag copy: render plain faces there, never drop targets. */
export function useIsInsideBoardDragOverlay(): boolean {
  return useContext(BoardDragOverlayContext)
}

/**
 * Registers a drag kind with the surrounding BoardDragContext: its overlay and announcements
 * are used for drags of that kind. The latest registration always wins.
 */
export function useRegisterBoardDragKind(
  kind: BoardDragKind,
  registration: BoardDragKindRegistration,
): void {
  const registry = useContext(BoardDragKindRegistryContext)
  if (registry === null) throw new Error('useRegisterBoardDragKind needs a BoardDragContext')
  useLayoutEffect(() => {
    registry.set(kind, registration)
  })
  useLayoutEffect(() => {
    return () => {
      registry.delete(kind)
    }
  }, [registry, kind])
}

/** One announcements object for the drag area: each step goes to the dragged item's kind. */
export function createRegistryAnnouncements(registry: BoardDragKindRegistry): Announcements {
  function readKindAnnouncements(active: { data: { current?: unknown } }): Announcements | null {
    const kind = readBoardDragItemData(active.data.current)?.kind
    return kind === undefined ? null : (registry.get(kind)?.announcements ?? null)
  }
  return {
    onDragStart: (event) => readKindAnnouncements(event.active)?.onDragStart(event),
    onDragMove: (event) => readKindAnnouncements(event.active)?.onDragMove?.(event),
    onDragOver: (event) => readKindAnnouncements(event.active)?.onDragOver(event),
    onDragEnd: (event) => readKindAnnouncements(event.active)?.onDragEnd(event),
    onDragCancel: (event) => readKindAnnouncements(event.active)?.onDragCancel(event),
  }
}
