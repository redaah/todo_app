import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  createBoardLabel,
  LABEL_COLOURS,
  useLanesDatabase,
  type LabelColour,
} from '../../services/database'
import { useBoardLabels } from './board-labels-context'
import { LABEL_COLOUR_NAMES, readLabelColourStyle } from './label-colour-names'
import { LABEL_NAME_TAKEN_MESSAGE, validateLabelName } from './label-name-rules'
import styles from './label-picker.module.css'

const LABEL_SAVE_FAILED_MESSAGE = "Couldn't save. Try again."
const DEFAULT_COLOUR: LabelColour = 'red'

/**
 * The "New label" group inside the card editor. Not a form (forms cannot nest): Enter in
 * "Label name" creates the label and never saves the card. A created label is saved to the
 * board at once, attached to no card; `onCreated` gets its id. A refused name keeps the text.
 */
export function NewLabelFields(props: { onCreated: (labelId: string) => void }): ReactNode {
  const database = useLanesDatabase()
  const { boardId, labels } = useBoardLabels()
  const [name, setName] = useState('')
  const [colour, setColour] = useState<LabelColour>(DEFAULT_COLOUR)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const isCreatingRef = useRef(false)
  const nameFieldRef = useRef<HTMLInputElement>(null)
  const fieldId = useId()
  const errorId = useId()
  const colourGroupName = useId()

  async function createLabel(): Promise<void> {
    if (isCreatingRef.current) return
    const checkedName = validateLabelName(name, labels)
    if (!checkedName.ok) {
      setErrorMessage(checkedName.error.message)
      nameFieldRef.current?.focus()
      return
    }
    isCreatingRef.current = true
    try {
      const label = await createBoardLabel(database, boardId, checkedName.value, colour)
      setName('')
      setColour(DEFAULT_COLOUR)
      setErrorMessage(null)
      props.onCreated(label.id)
    } catch (error) {
      const isTaken = error instanceof Error && error.message === LABEL_NAME_TAKEN_MESSAGE
      if (!isTaken) console.error('Creating the label failed', error)
      setErrorMessage(isTaken ? LABEL_NAME_TAKEN_MESSAGE : LABEL_SAVE_FAILED_MESSAGE)
      nameFieldRef.current?.focus()
    } finally {
      isCreatingRef.current = false
    }
  }

  function handleNameKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key !== 'Enter') return
    event.preventDefault()
    void createLabel()
  }

  return (
    <fieldset className={styles.newLabel}>
      <legend className={styles.legend}>New label</legend>
      <label className={styles.fieldLabel} htmlFor={fieldId}>
        Label name
      </label>
      <div className={styles.nameRow}>
        <input
          ref={nameFieldRef}
          id={fieldId}
          className={styles.nameInput}
          value={name}
          autoComplete="off"
          aria-invalid={errorMessage === null ? undefined : true}
          aria-describedby={errorMessage === null ? undefined : errorId}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={handleNameKeyDown}
        />
        <button type="button" className={styles.createButton} onClick={() => void createLabel()}>
          <span aria-hidden="true">+</span> Create label
        </button>
      </div>
      {errorMessage !== null && (
        <p id={errorId} role="alert" className={styles.fieldError}>
          {errorMessage}
        </p>
      )}
      <fieldset className={styles.colours}>
        <legend className={styles.coloursLegend}>Colour</legend>
        {LABEL_COLOURS.map((labelColour) => (
          <label
            key={labelColour}
            className={styles.colourChip}
            style={readLabelColourStyle(labelColour)}
          >
            <input
              type="radio"
              className="visually-hidden"
              name={colourGroupName}
              value={labelColour}
              checked={colour === labelColour}
              onChange={() => setColour(labelColour)}
            />
            <span className={styles.colourDot} aria-hidden="true" />
            {LABEL_COLOUR_NAMES[labelColour]}
          </label>
        ))}
      </fieldset>
    </fieldset>
  )
}
