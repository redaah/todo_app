import { useMemo, useState } from 'react'
import type { ChecklistItem } from '../../services/database'

/** A tick shown before the saved row has it; `isSaved` once the write went through. */
interface DoneOverride {
  done: boolean
  isSaved: boolean
}

export interface PendingChecklistChanges {
  /** Saved items per card with pending ticks applied and rows being deleted left out. */
  shownItemsByCardId: ReadonlyMap<string, ChecklistItem[]>
  showTick: (itemId: string, done: boolean) => void
  /** Keeps the tick until the saved rows show it, unless a later click changed it again. */
  markTickSaved: (itemId: string, done: boolean) => void
  dropTick: (itemId: string) => void
  setItemHidden: (itemId: string, isHidden: boolean) => void
}

function findSavedItem(
  itemsByCardId: ReadonlyMap<string, ChecklistItem[]>,
  itemId: string,
): ChecklistItem | undefined {
  for (const items of itemsByCardId.values()) {
    const item = items.find(({ id }) => id === itemId)
    if (item !== undefined) return item
  }
  return undefined
}

/** Saved ticks whose rows now show the same value (or are gone). */
function findCaughtUpTicks(
  savedItemsByCardId: ReadonlyMap<string, ChecklistItem[]>,
  doneOverrides: ReadonlyMap<string, DoneOverride>,
): string[] {
  return [...doneOverrides].flatMap(([itemId, override]) => {
    const savedItem = findSavedItem(savedItemsByCardId, itemId)
    const isCaughtUp = savedItem === undefined || savedItem.done === override.done
    return override.isSaved && isCaughtUp ? [itemId] : []
  })
}

/**
 * Ticks and deletes that show before their write is saved, for the whole board, so the card
 * editor and the tiles behind it always agree (even after the editor closes).
 */
export function usePendingChecklistChanges(
  savedItemsByCardId: ReadonlyMap<string, ChecklistItem[]>,
): PendingChecklistChanges {
  const [doneOverrides, setDoneOverrides] = useState<ReadonlyMap<string, DoneOverride>>(new Map())
  const [hiddenItemIds, setHiddenItemIds] = useState<ReadonlySet<string>>(new Set())

  // A saved tick is dropped once the live rows show it, so nothing flickers back. Done while
  // rendering (React's "adjust state when inputs change"), so no extra effect pass.
  const caughtUpIds = findCaughtUpTicks(savedItemsByCardId, doneOverrides)
  if (caughtUpIds.length > 0) {
    setDoneOverrides((current) => {
      const next = new Map(current)
      for (const itemId of caughtUpIds) next.delete(itemId)
      return next
    })
  }

  function setDoneOverride(itemId: string, override: DoneOverride | undefined): void {
    setDoneOverrides((current) => {
      const next = new Map(current)
      if (override === undefined) next.delete(itemId)
      else next.set(itemId, override)
      return next
    })
  }

  const shownItemsByCardId = useMemo(() => {
    const shown = new Map<string, ChecklistItem[]>()
    for (const [cardId, items] of savedItemsByCardId) {
      const visibleItems = items
        .filter((item) => !hiddenItemIds.has(item.id))
        .map((item) => {
          const override = doneOverrides.get(item.id)
          return override === undefined ? item : { ...item, done: override.done }
        })
      if (visibleItems.length > 0) shown.set(cardId, visibleItems)
    }
    return shown
  }, [savedItemsByCardId, doneOverrides, hiddenItemIds])

  return {
    shownItemsByCardId,
    showTick: (itemId, done) => setDoneOverride(itemId, { done, isSaved: false }),
    markTickSaved: (itemId, done) =>
      setDoneOverrides((current) => {
        if (current.get(itemId)?.done !== done) return current
        return new Map(current).set(itemId, { done, isSaved: true })
      }),
    dropTick: (itemId) => setDoneOverride(itemId, undefined),
    setItemHidden: (itemId, isHidden) =>
      setHiddenItemIds((current) => {
        const next = new Set(current)
        if (isHidden) next.add(itemId)
        else next.delete(itemId)
        return next
      }),
  }
}
