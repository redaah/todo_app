// User-facing text for export and import (screen spec F6-backup.md, "Copy").
// The three acceptance-test messages have no final full stop.
export const NOT_LANES_EXPORT_CODE = 'NOT_LANES_EXPORT'
export const NOT_LANES_EXPORT_MESSAGE = 'This file is not a Lanes export'
export const IMPORT_FAILED_MESSAGE = 'Import failed; your boards are unchanged'
export const EXPORT_FAILED_MESSAGE = "Couldn't export. Try again."
export const EXPORT_DONE_MESSAGE = 'Backup exported.'
export const REPLACE_BODY_TEXT =
  "All your current boards, with their columns, cards, labels and checklist items, will be deleted. This can't be undone."
export const REPLACE_TIP_TEXT = 'Tip: export first to keep a copy.'

function countBoardsInWords(count: number): string {
  return `${count} ${count === 1 ? 'board' : 'boards'}`
}

/** 'Replace your 3 boards with 2 boards from the file?'; each count picks its own word. */
export function describeBoardReplacement(savedBoardCount: number, fileBoardCount: number): string {
  return `Replace your ${countBoardsInWords(savedBoardCount)} with ${countBoardsInWords(fileBoardCount)} from the file?`
}

/** 'Backup imported: 2 boards.' / 'Backup imported: 1 board.' */
export function describeImportDone(importedBoardCount: number): string {
  return `Backup imported: ${countBoardsInWords(importedBoardCount)}.`
}
