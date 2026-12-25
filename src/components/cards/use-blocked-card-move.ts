import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

/** Same thresholds as the board's drag sensors: mouse 4px, touch a 200ms hold within 5px. */
const MOUSE_DISTANCE_PX = 4
const TOUCH_HOLD_MS = 200
const TOUCH_TOLERANCE_PX = 5

interface PressStart {
  x: number
  y: number
  isTouch: boolean
  holdTimer: ReturnType<typeof setTimeout> | null
}

export interface BlockedCardMove {
  /** True while a pointer is held on a tile whose moves are blocked (cursor not-allowed). */
  isPressed: boolean
  /** True once after a blocked pointer try: the click that ends it must not open the editor. */
  consumeBlockedClick(): boolean
  /** Space on the tile: reports the try and returns true. Other keys return false. */
  handleBlockedKeyDown(event: KeyboardEvent): boolean
  onPointerDown(event: PointerEvent): void
  onPointerMove(event: PointerEvent): void
  onPointerEnd(): void
}

/**
 * Notices card move tries while moves are blocked (`onBlockedCardMove` set): a mouse press
 * moved past 4px, a touch held 200ms, or Space. Each try calls `onBlockedCardMove`; the card
 * itself never moves. With `onBlockedCardMove` null every handler does nothing.
 */
export function useBlockedCardMove(onBlockedCardMove: (() => void) | null): BlockedCardMove {
  const pressRef = useRef<PressStart | null>(null)
  const swallowClickRef = useRef(false)
  const [isPressed, setIsPressed] = useState(false)

  function reportTry(): void {
    const press = pressRef.current
    if (press?.holdTimer) clearTimeout(press.holdTimer)
    pressRef.current = null
    swallowClickRef.current = true
    onBlockedCardMove?.()
  }

  function endPress(): void {
    const press = pressRef.current
    if (press?.holdTimer) clearTimeout(press.holdTimer)
    pressRef.current = null
    setIsPressed(false)
  }

  return {
    isPressed,
    consumeBlockedClick: () => {
      const wasBlocked = swallowClickRef.current
      swallowClickRef.current = false
      return wasBlocked
    },
    handleBlockedKeyDown: (event) => {
      if (onBlockedCardMove === null || (event.key !== ' ' && event.code !== 'Space')) return false
      event.preventDefault()
      onBlockedCardMove()
      return true
    },
    onPointerDown: (event) => {
      swallowClickRef.current = false
      if (onBlockedCardMove === null || !event.isPrimary || event.button !== 0) return
      const isTouch = event.pointerType === 'touch'
      endPress()
      // Keep hearing a mouse that leaves the tile while held (jsdom has no pointer capture).
      if (!isTouch) event.currentTarget.setPointerCapture?.(event.pointerId)
      pressRef.current = {
        x: event.clientX,
        y: event.clientY,
        isTouch,
        holdTimer: isTouch ? setTimeout(reportTry, TOUCH_HOLD_MS) : null,
      }
      setIsPressed(true)
    },
    onPointerMove: (event) => {
      const press = pressRef.current
      if (press === null) return
      const distance = Math.hypot(event.clientX - press.x, event.clientY - press.y)
      if (press.isTouch && distance > TOUCH_TOLERANCE_PX) endPress()
      else if (!press.isTouch && distance > MOUSE_DISTANCE_PX) reportTry()
    },
    onPointerEnd: endPress,
  }
}
