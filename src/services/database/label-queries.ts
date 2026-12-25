import type { LanesDatabase } from './lanes-database'
import type { Label, LabelColour } from './lanes-rows'
import { createRowId } from './row-ids'

/** Same copy as the label name rule in components/labels (services never import components). */
const LABEL_NAME_TAKEN_MESSAGE = 'A label with this name already exists'

function compareLabelNames(left: Label, right: Label): number {
  return left.name.toLowerCase().localeCompare(right.name.toLowerCase())
}

/** One board's labels, sorted by name ignoring case. */
export async function readBoardLabels(database: LanesDatabase, boardId: string): Promise<Label[]> {
  const labels = await database.labels.where('boardId').equals(boardId).toArray()
  return labels.sort(compareLabelNames)
}

/**
 * Pre: `name` passed validateLabelName (trimmed, 1–30 characters). One rw transaction
 * re-checks that no label on the board has the name (case ignored; another tab may have
 * added it) and saves the label, attached to no card. Rejects, storing nothing, with
 * 'A label with this name already exists' or 'Board not found'.
 */
export async function createBoardLabel(
  database: LanesDatabase,
  boardId: string,
  name: string,
  colour: LabelColour,
): Promise<Label> {
  return database.transaction('rw', database.boards, database.labels, async () => {
    if ((await database.boards.get(boardId)) === undefined) throw new Error('Board not found')
    const lowerName = name.toLowerCase()
    const boardLabels = await database.labels.where('boardId').equals(boardId).toArray()
    if (boardLabels.some((label) => label.name.toLowerCase() === lowerName)) {
      throw new Error(LABEL_NAME_TAKEN_MESSAGE)
    }
    const label: Label = { id: createRowId(), boardId, name, colour }
    await database.labels.add(label)
    return label
  })
}
