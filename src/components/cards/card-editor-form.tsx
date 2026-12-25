import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { updateCardDetails, useLanesDatabase, type Card } from '../../services/database'
import { CardEditorFooter } from './card-editor-footer'
import type { RenderEditorSections, RenderLabelPicker } from './card-editor-dialog'
import { validateCardTitle } from './card-title-rules'
import { useCardEditorDraft } from './use-card-editor-draft'
import { CARD_SAVE_FAILED_MESSAGE } from './use-board-card-order'
import styles from './card-editor.module.css'

export interface CardEditorFormProps {
  card: Card
  titleFieldRef: RefObject<HTMLInputElement | null>
  renderLabelPicker: RenderLabelPicker
  renderEditorSections: RenderEditorSections
  onCancel: () => void
  onSaved: () => void
}

/**
 * The editor's fields and footer. "Save" (or Enter in Title) checks the title, then writes
 * title, description, labels and due date in one go. A refused title or a failed write keeps
 * every edit. Sections after Labels come from `renderEditorSections`.
 */
export function CardEditorForm(props: CardEditorFormProps): ReactNode {
  const { card, titleFieldRef } = props
  const database = useLanesDatabase()
  const { draft, updateDraft, toggleLabel } = useCardEditorDraft(card)
  const [titleError, setTitleError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const isSavingRef = useRef(false)
  const titleId = useId()
  const titleErrorId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const titleField = titleFieldRef.current
    titleField?.setSelectionRange(titleField.value.length, titleField.value.length)
  }, [titleFieldRef])

  async function saveCard(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (isSavingRef.current) return
    const checkedTitle = validateCardTitle(draft.title)
    if (!checkedTitle.ok) {
      setSaveError(null)
      setTitleError(checkedTitle.error.message)
      titleFieldRef.current?.focus()
      return
    }
    isSavingRef.current = true
    setIsSaving(true)
    setTitleError(null)
    setSaveError(null)
    try {
      await updateCardDetails(database, card.id, { ...draft, title: checkedTitle.value })
      props.onSaved()
    } catch (error) {
      console.error('Saving the card failed', error)
      isSavingRef.current = false
      setIsSaving(false)
      setSaveError(CARD_SAVE_FAILED_MESSAGE)
    }
  }

  return (
    <form noValidate className={styles.form} onSubmit={(event) => void saveCard(event)}>
      <div className={styles.body}>
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor={titleId}>
            Title
          </label>
          <input
            ref={titleFieldRef}
            id={titleId}
            className={styles.titleInput}
            value={draft.title}
            autoComplete="off"
            aria-invalid={titleError === null ? undefined : true}
            aria-describedby={titleError === null ? undefined : titleErrorId}
            onChange={(event) => {
              updateDraft({ title: event.target.value })
              setTitleError(null)
            }}
          />
          {titleError !== null && (
            <p id={titleErrorId} role="alert" className={styles.fieldError}>
              {titleError}
            </p>
          )}
        </div>
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor={descriptionId}>
            Description
          </label>
          <textarea
            id={descriptionId}
            className={styles.descriptionInput}
            value={draft.description}
            placeholder="Add more detail"
            rows={6}
            onChange={(event) => updateDraft({ description: event.target.value })}
          />
        </div>
        {props.renderLabelPicker(draft.labelIds, toggleLabel)}
        {props.renderEditorSections({ cardId: card.id, draft, updateDraft })}
      </div>
      <CardEditorFooter saveError={saveError} isSaving={isSaving} onCancel={props.onCancel} />
    </form>
  )
}
