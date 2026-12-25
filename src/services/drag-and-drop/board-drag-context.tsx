import {
  DndContext,
  DragOverlay,
  TouchSensor,
  useSensor,
  useSensors,
  KeyboardCode,
  type DragStartEvent,
  type KeyboardCodes,
} from '@dnd-kit/core'
import { useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { detectBoardCollisions } from './board-collision-detection'
import { readBoardDragItemData } from './board-drag-items'
import {
  BoardDragKindRegistryContext,
  BoardDragOverlayScope,
  createRegistryAnnouncements,
  type BoardDragKindRegistry,
} from './board-drag-kind-registry'
import { boardKeyboardCoordinates } from './board-keyboard-coordinates'
import { BoardKeyboardSensor } from './board-keyboard-sensor'
import { BoardMousePointerSensor } from './board-mouse-pointer-sensor'

/** Space or Enter picks up and drops, Escape cancels; Tab never drops. */
const BOARD_KEYBOARD_CODES: KeyboardCodes = {
  start: [KeyboardCode.Space, KeyboardCode.Enter],
  end: [KeyboardCode.Space, KeyboardCode.Enter],
  cancel: [KeyboardCode.Esc],
}

/**
 * Auto-scroll starts when the pointer is this share of the scroller's size from its edge.
 * Sideways it is 5% (18px on a 360px phone), not dnd-kit's 20%: a wider band scrolls the
 * board while a finger rests on a visible column near the screen edge, and the column
 * slides away from under it before the drop.
 */
const BOARD_AUTO_SCROLL = { threshold: { x: 0.05, y: 0.2 } }

export interface BoardDragContextProps {
  /** Read by screen readers on every drag handle (aria-describedby) unless a handle sets its own. */
  instructions: string
  children: ReactNode
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/**
 * The one drag-and-drop area of a board. Mouse drags start after 4px, touch after a 200ms
 * hold (so swipes still scroll), keyboard with Space or Enter on a handle (Tab never drops;
 * a card tile keeps Enter for itself). Columns collide by closest centre, cards by the
 * pointer (detectBoardCollisions). Each drag kind
 * registers its overlay and announcements (useRegisterBoardDragKind). The one overlay is
 * portalled to <body> and hidden from screen readers (the live region speaks instead).
 */
export function BoardDragContext(props: BoardDragContextProps): ReactNode {
  const sensors = useSensors(
    useSensor(BoardMousePointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
    useSensor(BoardKeyboardSensor, {
      coordinateGetter: boardKeyboardCoordinates,
      keyboardCodes: BOARD_KEYBOARD_CODES,
    }),
  )
  const [registry] = useState<BoardDragKindRegistry>(() => new Map())
  const [announcements] = useState(() => createRegistryAnnouncements(registry))
  const [overlayContent, setOverlayContent] = useState<ReactNode>(null)

  function showOverlay({ active }: DragStartEvent): void {
    const item = readBoardDragItemData(active.data.current)
    const registration = item === null ? undefined : registry.get(item.kind)
    setOverlayContent(item === null ? null : (registration?.renderDragOverlay(item) ?? null))
  }

  return (
    <BoardDragKindRegistryContext value={registry}>
      <DndContext
        sensors={sensors}
        collisionDetection={detectBoardCollisions}
        autoScroll={BOARD_AUTO_SCROLL}
        accessibility={{
          announcements,
          screenReaderInstructions: { draggable: props.instructions },
        }}
        onDragStart={showOverlay}
        onDragEnd={() => setOverlayContent(null)}
        onDragCancel={() => setOverlayContent(null)}
      >
        {props.children}
        {createPortal(
          <DragOverlay dropAnimation={prefersReducedMotion() ? null : undefined}>
            {overlayContent === null ? null : (
              <div aria-hidden="true">
                <BoardDragOverlayScope>{overlayContent}</BoardDragOverlayScope>
              </div>
            )}
          </DragOverlay>,
          document.body,
        )}
      </DndContext>
    </BoardDragKindRegistryContext>
  )
}
