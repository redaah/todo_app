# Design by Contract Specification

Every significant function or method should define a **contract**.

## 1. Preconditions

Conditions that must be true before execution.

- examples:
  - "Card title is 1–120 characters after trimming."
  - "Target column belongs to the same board."

## 2. Postconditions

Conditions that must be true after execution.

- examples:
  - "Cards in the column keep the order the user left them in."
  - "Exactly one card row was written."

## 3. Invariants

Properties that must remain true throughout.

- examples:
  - "A column's card limit is empty or a whole number 1–99."
  - "Filters never change or reorder stored data."

## Implementation

- Use explicit checks, typed results, or narrow types.
- Document contracts in TSDoc or comments where appropriate.
- Contracts enable agents to:
  - auto-correct invalid code
  - reason about failures
  - iterate using "generate → test → fix" loops.

## 4. Standard Error Format

All error results should follow a consistent structure:

```typescript
interface AppError {
  errorCode: string // Machine-readable: "CARD_TITLE_BLANK"
  message: string // Human-readable: "Give the card a title."
  context?: Record<string, unknown> // Debug info: { columnId: 'c1' }
}

type Result<T> = { ok: true; value: T } | { ok: false; error: AppError }
```

- `errorCode`: SCREAMING_SNAKE_CASE, be specific.
- `message`: Actionable, shown to the user where relevant.
- `context`: Optional debug data.

## 5. Assertion Placement

- **Validate at boundaries**: form input, imported JSON files, data read from IndexedDB
  after a schema change.
- **Trust internal calls**: skip redundant checks between internal functions.
- Use types to enforce invariants; reserve runtime checks for boundaries.

```typescript
// Good: validate at the form boundary
function submitNewCardTitle(rawTitle: string): Result<CardTitle> {
  const title = rawTitle.trim()
  if (title.length === 0) {
    return { ok: false, error: { errorCode: 'CARD_TITLE_BLANK', message: 'Give the card a title.' } }
  }
  return { ok: true, value: title as CardTitle }
}

// Internal function trusts its caller
function createCard(columnId: ColumnId, title: CardTitle): Card { ... }
```

## 6. Return Type Contracts

Document when `undefined` is a valid return vs. an error condition:

```typescript
/** Returns undefined if the card doesn't exist (not an error). */
function findCard(cardId: CardId): Card | undefined { ... }

/** Throws CardNotFoundError if the card doesn't exist. */
function getCard(cardId: CardId): Card { ... }
```

- Use `| undefined` when absence is expected and valid.
- Throw (or return a failed `Result`) when absence indicates a problem.
