/**
 * Gives rows already in display order the positions 0..n-1.
 * Returns only the rows whose position changed (copies), ready for one `bulkPut`.
 */
export function renumberRowPositions<T extends { position: number }>(rowsInOrder: T[]): T[] {
  return rowsInOrder.flatMap((row, position) =>
    row.position === position ? [] : [{ ...row, position }],
  )
}
