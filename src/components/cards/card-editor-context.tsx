import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  CardEditorDialog,
  type RenderEditorSections,
  type RenderLabelPicker,
} from './card-editor-dialog'

const CARD_SAVED_MESSAGE = 'Card saved.'

const OpenCardEditorContext = createContext<((cardId: string) => void) | null>(null)

/** Selects the tile of a card on the board (tiles carry `data-card-id`). */
function findCardTileElement(cardId: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(cardId)}"]`)
}

/**
 * Owns the one card editor of the open board: which card is open, the hidden status that says
 * "Card saved.", and focus going back to the card's tile after every close (found again by
 * card id, so it works after the tile re-rendered). Key it by board id.
 */
export function CardEditorProvider(props: {
  renderLabelPicker: RenderLabelPicker
  renderEditorSections: RenderEditorSections
  children: ReactNode
}): ReactNode {
  const [openCardId, setOpenCardId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const cardIdToFocusRef = useRef<string | null>(null)

  const openCardEditor = useCallback((cardId: string) => {
    setStatusMessage('')
    setOpenCardId(cardId)
  }, [])

  useEffect(() => {
    const cardIdToFocus = cardIdToFocusRef.current
    if (cardIdToFocus === null) return
    cardIdToFocusRef.current = null
    findCardTileElement(cardIdToFocus)?.focus()
  })

  function closeCardEditor(wasSaved: boolean): void {
    cardIdToFocusRef.current = openCardId
    setOpenCardId(null)
    if (wasSaved) setStatusMessage(CARD_SAVED_MESSAGE)
  }

  return (
    <OpenCardEditorContext value={openCardEditor}>
      {props.children}
      <div role="status" className="visually-hidden">
        {statusMessage}
      </div>
      {openCardId !== null && (
        <CardEditorDialog
          key={openCardId}
          cardId={openCardId}
          renderLabelPicker={props.renderLabelPicker}
          renderEditorSections={props.renderEditorSections}
          onClose={() => closeCardEditor(false)}
          onSaved={() => closeCardEditor(true)}
        />
      )}
    </OpenCardEditorContext>
  )
}

/** Opens the card editor for a card. Throws outside CardEditorProvider. */
export function useOpenCardEditor(): (cardId: string) => void {
  const openCardEditor = useContext(OpenCardEditorContext)
  if (openCardEditor === null) throw new Error('useOpenCardEditor needs a CardEditorProvider')
  return openCardEditor
}
