import type { Announcements } from '@dnd-kit/core'
import { readBoardDragItemData } from '../../services/drag-and-drop'

/** A card's place as people hear it: the column name and a 1-based position. */
export interface SpokenCardPlace {
  columnName: string
  position: number
  total: number
}

/** What the card order hook decided for the drag step that is being announced. */
export interface CardDragPlaces {
  /** Where the card was picked up (said on pick up and cancel). */
  readStartPlace: () => SpokenCardPlace | null
  /** Where the card is now (said on move and drop). */
  readCurrentPlace: () => SpokenCardPlace | null
  /** True when the drop put the card back nowhere (outside every column): said as a cancel. */
  wasDroppedOutside: () => boolean
}

function describePlace({ columnName, position, total }: SpokenCardPlace): string {
  return `column ${columnName}, position ${position} of ${total}`
}

function toPlaceKey(place: SpokenCardPlace | null): string {
  return place === null ? '' : `${place.columnName}\n${place.position}\n${place.total}`
}

/**
 * Screen-reader words for card moves. The card order hook hears each drag step first and
 * records the places; these read them. A move is said only when the place changed, so the
 * extra reports dnd-kit makes while the lists settle stay silent.
 */
export function createCardDragAnnouncements(places: CardDragPlaces): Announcements {
  let lastSpokenPlaceKey = ''
  function readTitle(active: { data: { current?: unknown } }): string | null {
    return readBoardDragItemData(active.data.current)?.label ?? null
  }
  function sayCancelled(title: string | null): string | undefined {
    const start = places.readStartPlace()
    if (title === null || start === null) return undefined
    return `Move cancelled. Card ${title} is back in ${describePlace(start)}.`
  }
  return {
    onDragStart: ({ active }) => {
      const title = readTitle(active)
      const start = places.readStartPlace()
      lastSpokenPlaceKey = toPlaceKey(start)
      if (title === null || start === null) return undefined
      return `Picked up card ${title}. ${capitalise(describePlace(start))}.`
    },
    onDragOver: ({ active }) => {
      const title = readTitle(active)
      const current = places.readCurrentPlace()
      if (title === null || current === null) return undefined
      if (toPlaceKey(current) === lastSpokenPlaceKey) return undefined
      lastSpokenPlaceKey = toPlaceKey(current)
      return `Card ${title} is now in ${describePlace(current)}.`
    },
    onDragEnd: ({ active }) => {
      const title = readTitle(active)
      if (places.wasDroppedOutside()) return sayCancelled(title)
      const current = places.readCurrentPlace()
      if (title === null || current === null) return undefined
      return `Card ${title} dropped in ${describePlace(current)}.`
    },
    onDragCancel: ({ active }) => sayCancelled(readTitle(active)),
  }
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
