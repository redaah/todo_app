import type { Board } from '../../services/database'

/**
 * The board to show: the saved open board when it still exists, else the first board
 * by position, else undefined (no boards).
 */
export function resolveOpenBoard(boards: Board[], openBoardId: string | null): Board | undefined {
  const savedOpenBoard = boards.find((board) => board.id === openBoardId)
  if (savedOpenBoard !== undefined) return savedOpenBoard
  return [...boards].sort((left, right) => left.position - right.position)[0]
}
