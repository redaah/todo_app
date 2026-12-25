import { useState } from 'react'
import {
  addChecklistItem,
  deleteChecklistItem,
  setChecklistItemDone,
  useLanesDatabase,
  type ChecklistItem,
} from '../../services/database'
import { useBoardChecklist, useCardChecklistItems } from './board-checklist-progress-context'

const CHECKLIST_SAVE_FAILED_MESSAGE = "Couldn't save. Try again."
const ITEM_ADDED_MESSAGE = 'Item added.'
const ITEM_DELETED_MESSAGE = 'Item deleted.'

export interface ChecklistItemWrites {
  /** The card's items as the user should see them: pending ticks applied, deleted rows gone. */
  shownItems: ChecklistItem[]
  saveError: string | null
  statusMessage: string
  /** Pre: `text` passed validateChecklistItemText. Resolves true once the item is saved. */
  addItem: (text: string) => Promise<boolean>
  toggleItem: (item: ChecklistItem) => void
  deleteItem: (item: ChecklistItem) => void
  clearSaveError: () => void
}

/**
 * Checklist writes that save at once. Ticks and deletes show (here and on the tile) before the
 * write finishes and are undone if it fails; any failure shows "Couldn't save. Try again."
 * until the next checklist action.
 */
export function useChecklistItemWrites(cardId: string): ChecklistItemWrites {
  const database = useLanesDatabase()
  const pendingChanges = useBoardChecklist()
  const shownItems = useCardChecklistItems(cardId)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState('')

  function reportSaveFailure(what: string, error: unknown): void {
    console.error(`Checklist ${what} failed`, error)
    setStatusMessage('')
    setSaveError(CHECKLIST_SAVE_FAILED_MESSAGE)
  }

  async function addItem(text: string): Promise<boolean> {
    setSaveError(null)
    try {
      await addChecklistItem(database, cardId, text)
      setStatusMessage(ITEM_ADDED_MESSAGE)
      return true
    } catch (error) {
      reportSaveFailure('add', error)
      return false
    }
  }

  function toggleItem(item: ChecklistItem): void {
    const done = !item.done
    setSaveError(null)
    pendingChanges.showTick(item.id, done)
    setChecklistItemDone(database, item.id, done)
      .then(() => pendingChanges.markTickSaved(item.id, done))
      .catch((error: unknown) => {
        pendingChanges.dropTick(item.id)
        reportSaveFailure('tick', error)
      })
  }

  function deleteItem(item: ChecklistItem): void {
    setSaveError(null)
    pendingChanges.setItemHidden(item.id, true)
    setStatusMessage(ITEM_DELETED_MESSAGE)
    deleteChecklistItem(database, item.id).catch((error: unknown) => {
      pendingChanges.setItemHidden(item.id, false)
      reportSaveFailure('delete', error)
    })
  }

  return {
    shownItems,
    saveError,
    statusMessage,
    addItem,
    toggleItem,
    deleteItem,
    clearSaveError: () => setSaveError(null),
  }
}
