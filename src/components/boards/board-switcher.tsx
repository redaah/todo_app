import { useId, type ReactNode } from 'react'
import { saveOpenBoardId, useLanesDatabase, type Board } from '../../services/database'
import styles from './board-controls.module.css'

/** Native select labelled 'Board': lists boards in creation order; picking one opens it. */
export function BoardSwitcher(props: { boards: Board[]; openBoardId: string }): ReactNode {
  const database = useLanesDatabase()
  const fieldId = useId()

  return (
    <div className={styles.switcher}>
      <label className={styles.switcherLabel} htmlFor={fieldId}>
        Board
      </label>
      <select
        id={fieldId}
        className={styles.switcherSelect}
        value={props.openBoardId}
        onChange={(event) => void saveOpenBoardId(database, event.target.value)}
      >
        {props.boards.map((board) => (
          <option key={board.id} value={board.id}>
            {board.name}
          </option>
        ))}
      </select>
    </div>
  )
}
