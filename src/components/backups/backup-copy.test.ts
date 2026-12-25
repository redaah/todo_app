import { describe, expect, it } from 'vitest'
import { describeBoardReplacement } from './backup-copy'

// The replace dialog title: each count picks its own word, 1 → "board", anything else → "boards".
describe('describeBoardReplacement', () => {
  it.each([
    [3, 2, 'Replace your 3 boards with 2 boards from the file?'],
    [1, 2, 'Replace your 1 board with 2 boards from the file?'],
    [2, 1, 'Replace your 2 boards with 1 board from the file?'],
    [1, 1, 'Replace your 1 board with 1 board from the file?'],
    [2, 0, 'Replace your 2 boards with 0 boards from the file?'],
    [100, 250, 'Replace your 100 boards with 250 boards from the file?'],
  ])('test_AC_4_%i_saved_and_%i_in_the_file_reads_%s', (saved, inFile, title) => {
    expect(describeBoardReplacement(saved, inFile)).toBe(title)
  })
})
