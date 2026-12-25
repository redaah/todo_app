import { useState } from 'react'
import { moveColumnToPosition, useLanesDatabase, type Column } from '../../services/database'
import { arrayMove } from '../../services/drag-and-drop'
import { COLUMN_SAVE_FAILED_MESSAGE } from './column-rename-form'

export interface BoardColumnOrder {
  orderedColumns: Column[]
  saveErrorMessage: string | null
  moveColumn: (columnId: string, targetIndex: number) => void
}

function haveSameIdsInOrder(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((id, index) => id === right[index])
}

function haveSameIds(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((id) => right.includes(id))
}

/**
 * The column order shown on screen. After a drop the new order shows at once from local state,
 * then saves; the local order is dropped when the saved order matches it, when columns are added
 * or deleted, or when the save fails (the old order comes back with 'Couldn't save. Try again.').
 */
export function useBoardColumnOrder(columns: Column[]): BoardColumnOrder {
  const database = useLanesDatabase()
  const [localOrder, setLocalOrder] = useState<string[] | null>(null)
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null)
  const savedOrder = columns.map((column) => column.id)

  const localOrderIsOutOfDate =
    localOrder !== null &&
    (haveSameIdsInOrder(localOrder, savedOrder) || !haveSameIds(localOrder, savedOrder))
  if (localOrderIsOutOfDate) setLocalOrder(null)

  const columnsById = new Map(columns.map((column) => [column.id, column]))
  const orderedColumns =
    localOrder === null || localOrderIsOutOfDate
      ? columns
      : localOrder.flatMap((id) => columnsById.get(id) ?? [])

  function moveColumn(columnId: string, targetIndex: number): void {
    const shownOrder = orderedColumns.map((column) => column.id)
    const fromIndex = shownOrder.indexOf(columnId)
    if (fromIndex === -1 || fromIndex === targetIndex) return
    setLocalOrder(arrayMove(shownOrder, fromIndex, targetIndex))
    setSaveErrorMessage(null)
    moveColumnToPosition(database, columnId, targetIndex).catch((error: unknown) => {
      console.error('Saving the column order failed', error)
      setLocalOrder(null)
      setSaveErrorMessage(COLUMN_SAVE_FAILED_MESSAGE)
    })
  }

  return { orderedColumns, saveErrorMessage, moveColumn }
}
