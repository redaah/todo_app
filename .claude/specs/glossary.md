# Domain Glossary

Maps the words people use for this product to the code that implements them.
Agents read it to turn a request ("set a column limit") into the right files.

`/sprint-zero` filled the first entries from the product definition's domain entities.
Add a term whenever a new domain idea appears; update code references when you rename.

## Rules

- Use these terms everywhere: in backlog items, tests, code names and docs.
- One concept, one name. If two words mean the same thing, pick one and list the
  other under **User terms**.
- Code names follow `naming-conventions.md` (for example `ChecklistItem` type,
  `components/checklist-items/` folder).

## Entry Format

```markdown
### {Term}

**User terms**: {words people say for it}
**Code constructs**: {files, types, tables, routes; `TBD` until code exists}
**Domain invariants**: {rules that must always hold, written so a test could fail}
**Related**: {other glossary terms}
```

---

## Terms

### Board

**User terms**: board, project board, sample board
**Code constructs**: `Board` type and `boards` table (`src/services/database/lanes-rows.ts`,
`lanes-database.ts`); `board-queries.ts` (`createBoard`, `renameBoard`,
`deleteBoardWithContents`, `listBoards`); `sample-board-seeding.ts`;
`src/components/boards/` (`validateBoardName`, `BoardsShell`, `buildSampleBoardRows`);
`src/start-lanes-session.ts`
**Domain invariants**:
- A board name is 1–60 characters after trimming; a blank name is refused.
- Deleting a board always asks for confirmation.
- Deleting a board deletes its columns, cards, labels and checklist items in one step.
- Board positions are 0..n-1 with no gaps.
- The very first visit in a browser opens a sample board; deleting every board later does not bring it back.
**Related**: Open board, Column, Label

### Open board

**User terms**: current board, selected board, the board I am looking at
**Code constructs**: `openBoardId` setting (`src/services/database/open-board-settings.ts`);
`resolveOpenBoard` (`src/components/boards/open-board-choice.ts`); `board-switcher.tsx`
**Domain invariants**:
- Exactly one board is open whenever at least one board exists; none when there are none.
- The open board is remembered across reloads; if it no longer exists, the first board opens.
- Creating a board opens it; deleting the open board opens the first board left.
**Related**: Board

### Column

**User terms**: column, lane, list, stage; "card limit" is also called WIP limit or work limit
**Code constructs**: `Column` type and `columns` table (`src/services/database/lanes-rows.ts`;
`cardLimit` null = no limit); `column-queries.ts` (`addColumnToBoard`, `updateColumnSettings`,
`moveColumnToPosition`); `column-deletion.ts` (`deleteColumnWithCards`);
`src/components/columns/` (`validateColumnName`, `validateColumnCardLimit`,
`formatColumnCardCount`, `BoardColumnsView`); `src/services/drag-and-drop/` (reordering)
**Domain invariants**:
- A column name is 1–60 characters after trimming.
- A card limit is empty (no limit) or a whole number 1–99.
- When a column holds more cards than its limit, its header shows a warning with the
  count ("6 / 5"). Moving a card into a full column is still allowed.
- Column positions within a board are 0..n-1 with no gaps; a new column goes last.
- Deleting a column deletes its cards (and their checklist items) in one step.
- Deleting a column that still has cards asks for confirmation first.
**Related**: Board, Card

### Card

**User terms**: card, task, item, ticket
**Code constructs**: `Card` type and `cards` table (`src/services/database/lanes-rows.ts`);
`card-queries.ts` (`addCardToColumn`, `moveCardToPosition`); `card-details-queries.ts`
(`readCardEditorContext`, `updateCardDetails`); `src/components/cards/` (`validateCardTitle`,
`ColumnCardList`, `BoardCardOrderProvider`, `CardEditorProvider` = the card editor dialog);
`src/services/drag-and-drop/` (the `card` drag kind, `card-list` drop zones)
**Domain invariants**:
- A card title is 1–120 characters after trimming; a blank title is refused with a
  message and nothing is saved.
- Card order within a column is kept exactly as the user left it, across reloads. Card
  positions in a column are 0..n-1 with no gaps; a new card goes last.
- A card dropped outside every column goes back where it was; nothing is saved.
- A card is overdue when its due date is before today (local time) and it is not in
  the board's last column; overdue cards are visibly marked.
- A card with checklist items shows progress as "done / total".
- Card text is always shown as plain text, never run as HTML.
- Filters only hide cards; they never change or reorder data.
- Importing a file that is not a valid Lanes export is refused with a message, and
  existing boards (and their cards) are left unchanged.
- The card editor's "Save" writes title, description, labels and due date together;
  Cancel, Close and Escape write none of them (checklist changes save at once).
**Related**: Column, Label, Due date, Checklist

### Label

**User terms**: label, tag, colour
**Code constructs**: `Label` type and `labels` table (`src/services/database/lanes-rows.ts`;
`colour` is one of red, orange, yellow, green, blue, purple); `label-queries.ts`
(`readBoardLabels`, `createBoardLabel`); `src/components/labels/` (`validateLabelName`,
`BoardLabelsProvider`, `CardLabelChips`, `CardLabelPicker`); `Card.labelIds`
**Domain invariants**:
- A label belongs to one board and tags only that board's cards.
- A label name is 1–30 characters after trimming and unique on its board, case ignored.
- Creating a label saves it to the board at once, attached to no card; it stays even if
  the card editor is cancelled.
- Filtering by label only hides cards; it never changes data.
**Related**: Board, Card

### Due date

**User terms**: due date, deadline, due
**Code constructs**: `Card.dueDate` (`LocalDate` or null); `src/services/local-dates/`
(`isLocalDate`, `useLocalToday`); `src/components/due-dates/` (`CardDueDateField`, badge)
**Domain invariants**:
- A due date is a calendar day with no time or timezone; it is saved only by "Save".
**Related**: Card, Overdue

### Overdue

**User terms**: overdue, late, past due
**Code constructs**: `isCardOverdue`, `BoardDueDatesProvider` (in `components/due-dates/`)
**Domain invariants**:
- Due date before today (local time) and not in the board's last column; local midnight rolls it.
**Related**: Due date, Column

### Board filter

**User terms**: search, filter, filter bar, find a card
**Code constructs**: `src/components/board-filters/` (`BoardCardFilter`,
`matchesBoardCardFilter`, `BoardFilterProvider`, `useBoardFilter`, `BoardFilterBar`,
`NoCardsMatchBanner`); `src/board-filter-wiring.tsx`; `readLocalWeekEnd`
(`src/services/local-dates/`)
**Domain invariants**:
- A card shows only when it matches every active part: text (title or description, case
  ignored), label, and due state (overdue, due this week Monday–Sunday, or no date).
- Filters only hide cards; they never save, change or reorder data, and column header
  counts keep the saved totals.
- The filter is never saved; opening another board or reloading clears it.
- While a filter is active, cards cannot be moved; a try shows "Clear filters to move cards".
**Related**: Card, Label, Due date, Overdue

### Checklist

**User terms**: checklist, to-do list on a card, subtasks
**Code constructs**: `src/components/checklists/` (`CardChecklistEditor`, editor section;
`CardChecklistProgress`, tile "done / total"; `BoardChecklistProgressProvider`)
**Domain invariants**:
- Adding, ticking and deleting items save at once; Cancel does not undo them.
- The tile shows "done / total" only when the card has at least one item.
**Related**: Card, Checklist item

### Checklist item

**User terms**: checklist item, item, step, subtask
**Code constructs**: `ChecklistItem` type, `checklistItems` table, `checklist-queries.ts`
**Domain invariants**:
- Text is 1–200 characters after trimming; new items go last (positions stay 0..n-1).
**Related**: Checklist

### Backup

**User terms**: backup, export, import, restore, Lanes export file
**Code constructs**: `src/components/backups/` (`LanesExportFile`, `buildLanesBackup`,
`parseLanesExport`, `buildRowsFromLanesExport`, `BackupProvider`, `BackupButtons`,
`BackupMessageBar`); `readAllBoardRows`, `replaceAllBoards`
(`src/services/database/all-boards-*.ts`); `src/services/file-transfer/`;
`src/lanes-export-rules.ts`
**Domain invariants**:
- An export holds every board with its columns, labels, cards and checklist items, with
  `format: 'lanes-export'` and `version: 1`.
- Import replaces every board in one transaction: it replaces everything or changes nothing.
- A file that is not a valid Lanes export, or is over 20 MB (`MAX_LANES_EXPORT_BYTES`, never read), is refused; nothing changes.
- Card labels are matched to the board's labels by exact name (after trimming).
- Replacing saved boards always asks for confirmation first.
**Related**: Board, Column, Card, Label, Checklist item
