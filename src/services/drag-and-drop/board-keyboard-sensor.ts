import { KeyboardSensor, type KeyboardSensorProps, type SensorInstance } from '@dnd-kit/core'

/** About one second of frames: after that held keys go on even if nothing is measured. */
const MAX_FRAMES_TO_WAIT_FOR_MEASURING = 60

function copyKeyDown(event: KeyboardEvent): KeyboardEvent {
  return new KeyboardEvent('keydown', {
    key: event.key,
    code: event.code,
    shiftKey: event.shiftKey,
    bubbles: true,
    cancelable: true,
  })
}

/**
 * dnd-kit's KeyboardSensor, minus its lost keys. dnd-kit starts listening one timer tick after
 * the pick up, moves nothing until the drop targets are measured, and drops on the target it
 * knew at the last redraw. Keys pressed faster than that were lost or acted on stale targets:
 * a quick Space, ArrowLeft, Space left the column lifted, or dropped it where it was.
 * This sensor holds keys during a keyboard drag and hands them to dnd-kit in order, one per
 * redraw, once it listens and has measured.
 */
export class BoardKeyboardSensor implements SensorInstance {
  static activators = KeyboardSensor.activators
  autoScrollEnabled: boolean
  private readonly props: KeyboardSensorProps
  private readonly ownerDocument: Document
  private readonly heldKeys: KeyboardEvent[] = []
  private readonly handedOverKeys = new WeakSet<Event>()
  private isWaitingForRedraw = true
  private framesWaited = 0

  constructor(props: KeyboardSensorProps) {
    const keyboardSensor = new KeyboardSensor(props)
    this.autoScrollEnabled = keyboardSensor.autoScrollEnabled
    this.props = props
    this.ownerDocument = (props.event.target as Node | null)?.ownerDocument ?? document
    this.ownerDocument.addEventListener('keydown', this.holdKey, { capture: true })
    // Queued after KeyboardSensor's own timer, so dnd-kit listens before any key goes on.
    setTimeout(() => this.handOverWhenReady())
  }

  private isDragActive(): boolean {
    return this.props.context.current.active !== null
  }

  /** An arrow key moves nothing until dnd-kit has measured the lifted item and the targets. */
  private isDragAreaMeasured(): boolean {
    const { collisionRect, droppableRects } = this.props.context.current
    return collisionRect !== null && droppableRects.size > 0
  }

  private readonly holdKey = (event: Event): void => {
    if (event === this.props.event || this.handedOverKeys.has(event)) return
    if (!(event instanceof KeyboardEvent)) return
    if (!this.isDragActive()) {
      this.stopHolding()
      return
    }
    if (!this.isWaitingForRedraw && this.heldKeys.length === 0) {
      this.waitForRedraw()
      return
    }
    event.preventDefault()
    event.stopImmediatePropagation()
    this.heldKeys.push(copyKeyDown(event))
  }

  private waitForRedraw(): void {
    this.isWaitingForRedraw = true
    requestAnimationFrame(() => this.handOverWhenReady())
  }

  private handOverWhenReady(): void {
    const isMeasured = this.isDragAreaMeasured()
    if (!isMeasured && this.framesWaited < MAX_FRAMES_TO_WAIT_FOR_MEASURING) {
      this.framesWaited += 1
      requestAnimationFrame(() => this.handOverWhenReady())
      return
    }
    this.isWaitingForRedraw = false
    const key = this.heldKeys.shift()
    if (key === undefined) return
    if (!this.isDragActive()) {
      this.stopHolding()
      return
    }
    this.handedOverKeys.add(key)
    this.ownerDocument.dispatchEvent(key)
    this.waitForRedraw()
  }

  private stopHolding(): void {
    this.heldKeys.length = 0
    this.ownerDocument.removeEventListener('keydown', this.holdKey, { capture: true })
  }
}
