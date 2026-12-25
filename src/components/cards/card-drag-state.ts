import type { CardDragPlaces, SpokenCardPlace } from './card-drag-announcements'
import type { CardIdsByColumn, CardPlace } from './card-order-preview'

/**
 * What the card order hook remembers during one card drag. Kept outside React state: the
 * drag steps read and write it straight away, and the announcements read it right after.
 */
export class CardDragState {
  preview: CardIdsByColumn | null = null
  startPlace: CardPlace | null = null
  currentPlace: SpokenCardPlace | null = null
  wasDroppedOutside = false
  /** True for one frame after the preview moved the card to another column (pointer drags). */
  hasJustChangedColumn = false
  private startSpokenPlace: SpokenCardPlace | null = null

  readonly places: CardDragPlaces = {
    readStartPlace: () => this.startSpokenPlace,
    readCurrentPlace: () => this.currentPlace,
    wasDroppedOutside: () => this.wasDroppedOutside,
  }

  begin(startPlace: CardPlace | null, startSpokenPlace: SpokenCardPlace | null): void {
    this.startPlace = startPlace
    this.startSpokenPlace = startSpokenPlace
    this.currentPlace = startSpokenPlace
    this.wasDroppedOutside = false
    this.hasJustChangedColumn = false
  }

  showPreview(order: CardIdsByColumn | null): void {
    this.preview = order
  }

  noteCurrentPlace(place: SpokenCardPlace | null): void {
    this.currentPlace = place
  }

  noteDropOutside(wasDroppedOutside: boolean): void {
    this.wasDroppedOutside = wasDroppedOutside
  }

  /**
   * Ignores further column changes until the next frame: the lists have moved under the
   * pointer, and reacting at once would bounce the card back and forth.
   */
  noteColumnChange(): void {
    this.hasJustChangedColumn = true
    requestAnimationFrame(() => {
      this.hasJustChangedColumn = false
    })
  }
}

/** One string per order (empty columns ignored): equal strings mean the same order. */
export function readOrderSignature(order: CardIdsByColumn): string {
  return [...order]
    .filter(([, ids]) => ids.length > 0)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([columnId, ids]) => `${columnId}:${ids.join(',')}`)
    .join('|')
}

/** The card ids in an order, sorted: equal strings mean the same cards. */
export function readOrderCardIds(order: CardIdsByColumn): string {
  return [...order.values()].flat().sort().join(',')
}
