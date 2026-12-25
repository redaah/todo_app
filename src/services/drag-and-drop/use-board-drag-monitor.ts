import { useDndMonitor, type Active, type Over } from '@dnd-kit/core'
import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  readBoardDragItemData,
  readBoardDropTargetData,
  type BoardDragItemData,
  type BoardDragKind,
  type BoardDropTargetData,
} from './board-drag-items'

/** A drag step as a feature sees it: the dragged item and the target under it (if any). */
export interface BoardDragEvent {
  active: BoardDragItemData
  over: BoardDropTargetData | null
  /** True when the drag was started from the keyboard (no pointer to jitter around). */
  isKeyboardDrag: boolean
}

export interface BoardDragListener {
  onDragStart?: (event: BoardDragEvent) => void
  onDragOver?: (event: BoardDragEvent) => void
  onDragEnd?: (event: BoardDragEvent) => void
  onDragCancel?: (event: BoardDragEvent) => void
}

type BoardDragStep = keyof BoardDragListener
interface DndStep {
  active: Active
  over: Over | null
  activatorEvent: Event
}

/**
 * Calls `listener` only for drags of `kind`. Must render inside BoardDragContext. It registers
 * once (the latest `listener` is always called), so it hears each step before the
 * screen-reader announcements do: announcements can read what the listener just decided.
 */
export function useBoardDragMonitor(kind: BoardDragKind, listener: BoardDragListener): void {
  const latestListener = useRef(listener)
  useLayoutEffect(() => {
    latestListener.current = listener
  })

  const monitor = useMemo(() => {
    function forward(step: BoardDragStep, { active, over, activatorEvent }: DndStep): void {
      const activeItem = readBoardDragItemData(active.data.current)
      if (activeItem?.kind !== kind) return
      const event = {
        active: activeItem,
        over: readBoardDropTargetData(over?.data.current),
        isKeyboardDrag: activatorEvent instanceof KeyboardEvent,
      }
      latestListener.current[step]?.(event)
    }
    return {
      onDragStart: ({ active, activatorEvent }: Omit<DndStep, 'over'>) =>
        forward('onDragStart', { active, activatorEvent, over: null }),
      onDragOver: (step: DndStep) => forward('onDragOver', step),
      onDragEnd: (step: DndStep) => forward('onDragEnd', step),
      onDragCancel: (step: DndStep) => forward('onDragCancel', step),
    }
  }, [kind])
  useDndMonitor(monitor)
}
