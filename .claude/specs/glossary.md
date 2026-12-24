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
**Code constructs**: TBD
**Domain invariants**:
- A board name is 1–60 characters after trimming; a blank name is refused.
- Deleting a board always asks for confirmation.
- The very first visit in a browser opens a sample board; deleting every board later does not bring it back.
**Related**: Column, Label

### Column

**User terms**: column, lane, list, stage
**Code constructs**: TBD
**Domain invariants**:
- A column name is 1–60 characters after trimming.
- A card limit is empty (no limit) or a whole number 1–99.
- When a column holds more cards than its limit, its header shows a warning with the
  count ("6 / 5"). Moving a card into a full column is still allowed.
- Deleting a column that still has cards asks for confirmation first.
**Related**: Board, Card

### Card

**User terms**: card, task, item, ticket
**Code constructs**: TBD
**Domain invariants**:
- A card title is 1–120 characters after trimming; a blank title is refused with a
  message and nothing is saved.
- Card order within a column is kept exactly as the user left it, across reloads.
- A card is overdue when its due date is before today (local time) and it is not in
  the board's last column; overdue cards are visibly marked.
- A card with checklist items shows progress as "done / total".
- Card text is always shown as plain text, never run as HTML.
- Filters only hide cards; they never change or reorder data.
- Importing a file that is not a valid Lanes export is refused with a message, and
  existing boards (and their cards) are left unchanged.
**Related**: Column, Label, ChecklistItem

### Label

**User terms**: label, tag, colour
**Code constructs**: TBD
**Domain invariants**:
- A label belongs to one board and tags only that board's cards.
- Filtering by label only hides cards; it never changes data.
**Related**: Board, Card

### ChecklistItem

**User terms**: checklist item, step, subtask
**Code constructs**: TBD
**Domain invariants**:
- Each item is done or not done; order within the card is kept as the user left it.
- The card shows "done / total" when it has at least one item.
**Related**: Card
