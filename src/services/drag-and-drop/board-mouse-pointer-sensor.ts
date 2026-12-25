import { PointerSensor, type PointerSensorOptions } from '@dnd-kit/core'
import type { PointerEvent as ReactPointerEvent } from 'react'

/**
 * dnd-kit's PointerSensor for mouse and pen only: the primary button starts a drag (after the
 * activation distance). Touch pointers are left to the TouchSensor, so a finger still needs
 * its 200ms hold and a swipe keeps scrolling the board.
 */
export class BoardMousePointerSensor extends PointerSensor {
  static activators = [
    {
      eventName: 'onPointerDown' as const,
      handler: (
        { nativeEvent: event }: ReactPointerEvent,
        { onActivation }: PointerSensorOptions,
      ): boolean => {
        if (!event.isPrimary || event.button !== 0 || event.pointerType === 'touch') return false
        onActivation?.({ event })
        return true
      },
    },
  ]
}
