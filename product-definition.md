# Product Definition — Lanes

Filled in before running `/sprint-zero --from product-definition.md tech-stack-config.md`.

---

## Product Identity

**Name:** Lanes
**Type:** web_app
**Domain:** saas
**Description:** Lanes is a kanban board for planning work. A board has columns
(such as To do, Doing, Done) and each column holds cards. You drag cards between
columns to show progress, and drag columns to reorder them. Each column can have a
limit on how many cards it holds, and the board warns you when a column goes over,
so work doesn't pile up. Cards carry a description, coloured labels, a due date and a
checklist; overdue cards stand out. A search and filter bar narrows the board to what
matters right now. Everything runs in the browser and is saved on the device, so it
works offline and needs no account. A first-time visitor sees a sample board, so the
app makes sense at a glance.
**Target Users:** a person or a small team lead who wants a fast, good-looking board
for personal projects or a small team's week, without signing up for anything.

---

## Core Features (MVP)

1. **Boards:** create, rename, switch between and delete boards; a first visit opens a sample board.
   - Entities: Board
2. **Columns with work limits:** add, rename, reorder (drag) and delete columns; set an optional card limit per column and show a clear warning when it is exceeded.
   - Entities: Column, Board
3. **Cards and drag-and-drop:** add cards, drag them within and between columns (mouse, touch and keyboard), and open a card to edit title, description, labels, due date and checklist.
   - Entities: Card, Column, Label, ChecklistItem
4. **Search and filters:** filter the board by text, by label and by due state (overdue, due this week, no date), with a count of matching cards.
   - Entities: Card, Label
5. **Saved on this device, with backup:** the boards survive reloads and restarts; export all boards to a JSON file and import them back.
   - Entities: Board, Column, Card

---

## Domain Model

### Entities

| Entity | Description | Relationships |
|--------|-------------|---------------|
| Board | A named set of columns | has_many Column, has_many Label |
| Column | A stage of work on a board, with an optional card limit | belongs_to Board, has_many Card (ordered) |
| Card | One piece of work | belongs_to Column, has_many ChecklistItem, has_many Label |
| Label | A named colour used to tag cards on one board | belongs_to Board |
| ChecklistItem | One step inside a card, done or not done | belongs_to Card (ordered) |

### Business Rules

- A card title is required: 1–120 characters after trimming. A blank title is refused with a message and nothing is saved.
- A board name and a column name are required: 1–60 characters after trimming.
- A column's card limit is empty (no limit) or a whole number from 1 to 99.
- When a column holds more cards than its limit, its header shows a warning with the count (for example "6 / 5"). Moving a card into a full column is still allowed — the warning is the rule, not a block.
- Card order within a column is kept exactly as the user left it, across reloads.
- A card is overdue when its due date is before today (local time) and the card is not in the board's last column. Overdue cards are visibly marked.
- Deleting a column that still has cards asks for confirmation first. Deleting a board always asks for confirmation.
- A card shows checklist progress as "done / total" when it has checklist items.
- Text typed by the user is always shown as plain text, never run as HTML.
- Importing a file that is not a valid Lanes export is refused with a message, and existing boards are left unchanged.
- Filters only hide cards; they never change or reorder data.

---

## Integrations

| Integration | Purpose | Required for MVP? |
|-------------|---------|-------------------|
| none | — | no |

---

## Deployment

**Target:** static hosting (GitHub Pages at https://todo.vaqcorp.com/), built by GitHub Actions
**Scale:** prototype
**Region:** n/a

---

## Constraints

- No server and no account: all data stays in the visitor's browser.
- Must work on a 360px-wide phone screen and on desktop.
- Drag-and-drop must also work with the keyboard (accessibility).
- Light and dark appearance, following the system setting.

---

## Notes

- Out of scope for the MVP: sharing boards between people, sign-in, attachments, comments, undo history.
- The sample board should look like a real small project (a product launch), with labels, due dates (one overdue) and one column over its limit, so every feature is visible on first load.
