import { useCallback, useEffect, useId, useRef, type ReactNode } from 'react'
import {
  readCardEditorContext,
  useLiveDatabaseQuery,
  type CardDetailsChanges,
  type CardEditorContext,
  type LanesDatabase,
} from '../../services/database'
import { useModalDialog } from '../../services/dialogs'
import { CardEditorForm } from './card-editor-form'
import styles from './card-editor.module.css'

/** Draws the "Labels" section of the editor for the draft's label ids (lanes-app passes it). */
export type RenderLabelPicker = (
  selectedLabelIds: string[],
  onToggleLabel: (labelId: string) => void,
) => ReactNode

/** What the editor's later sections get: the card id and the draft (due date goes with Save). */
export interface CardEditorSectionsArgs {
  cardId: string
  draft: CardDetailsChanges
  updateDraft: (patch: Partial<CardDetailsChanges>) => void
}

/** Draws the sections after Labels (due date, checklist); lanes-app passes it. */
export type RenderEditorSections = (args: CardEditorSectionsArgs) => ReactNode

export interface CardEditorDialogProps {
  cardId: string
  renderLabelPicker: RenderLabelPicker
  renderEditorSections: RenderEditorSections
  /** Cancel, Close or Escape: nothing was written. */
  onClose: () => void
  /** The card was written. */
  onSaved: () => void
}

/**
 * The card editor of one card. Loads the card and its column name, then shows the dialog;
 * shows nothing while loading and closes itself if the card is gone.
 */
export function CardEditorDialog(props: CardEditorDialogProps): ReactNode {
  const { cardId, onClose } = props
  const readEditorContext = useCallback(
    (database: LanesDatabase) => readCardEditorContext(database, cardId),
    [cardId],
  )
  const editorContext = useLiveDatabaseQuery(readEditorContext, [cardId])

  useEffect(() => {
    if (editorContext === null) onClose()
  }, [editorContext, onClose])

  if (editorContext === undefined || editorContext === null) return null
  return <LoadedCardEditor {...props} editorContext={editorContext} />
}

function LoadedCardEditor(
  props: CardEditorDialogProps & { editorContext: CardEditorContext },
): ReactNode {
  const titleFieldRef = useRef<HTMLInputElement>(null)
  const { dialogRef, cancelDialog, dialogEventProps } = useModalDialog(props.onClose, titleFieldRef)
  const headingId = useId()
  const { card, columnName } = props.editorContext

  return (
    <dialog
      ref={dialogRef}
      className={styles.editor}
      aria-labelledby={headingId}
      {...dialogEventProps}
    >
      <header className={styles.header}>
        <div className={styles.headingText}>
          <h2 id={headingId} className={styles.heading}>
            Edit card
          </h2>
          <p className={styles.columnName} title={columnName}>
            In column {columnName}
          </p>
        </div>
        <button
          type="button"
          className={styles.closeButton}
          aria-label="Close"
          title="Close"
          onClick={cancelDialog}
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <CardEditorForm
        card={card}
        titleFieldRef={titleFieldRef}
        renderLabelPicker={props.renderLabelPicker}
        renderEditorSections={props.renderEditorSections}
        onCancel={cancelDialog}
        onSaved={props.onSaved}
      />
    </dialog>
  )
}
