import { useState } from 'react'
import type { Card, CardDetailsChanges } from '../../services/database'

export interface CardEditorDraft {
  draft: CardDetailsChanges
  updateDraft: (patch: Partial<CardDetailsChanges>) => void
  toggleLabel: (labelId: string) => void
}

/**
 * The card editor's unsaved edits. Copied from the card once, when the editor opens: later
 * changes to the stored card never overwrite what the user is typing.
 */
export function useCardEditorDraft(card: Card): CardEditorDraft {
  const [draft, setDraft] = useState<CardDetailsChanges>(() => ({
    title: card.title,
    description: card.description,
    labelIds: card.labelIds,
    dueDate: card.dueDate,
  }))

  return {
    draft,
    updateDraft: (patch) => setDraft((current) => ({ ...current, ...patch })),
    toggleLabel: (labelId) =>
      setDraft((current) => ({
        ...current,
        labelIds: current.labelIds.includes(labelId)
          ? current.labelIds.filter((id) => id !== labelId)
          : [...current.labelIds, labelId],
      })),
  }
}
