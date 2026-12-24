# Type Safety Specification

Strong typing reduces ambiguity for both humans and AI agents.

## 1. Function Signatures

- **Exported functions must have explicit parameter and return types.**
- Never use `any`. Use `unknown` and narrow it. If `any` is truly required, add a
  comment explaining why and an `eslint-disable-next-line` for that line only.

```typescript
// Bad
function processData(data) { ... }

// Good
function moveCardToColumn(card: Card, targetColumnId: ColumnId): Card { ... }

// Acceptable (with justification)
function parseImportedFile(text: string): unknown {
  // unknown: the file comes from the user; parseLanesExport() narrows it
  return JSON.parse(text)
}
```

## 2. Prefer Structured Types

- Use `type` / `interface` for records instead of loose objects or `Record<string, unknown>`.
- Structured types provide self-documenting schemas agents can parse.

```typescript
// Bad
function getBoard(): object { return { id: 1, name: 'Launch' } }

// Good
interface Board {
  id: BoardId
  name: string
}
function getBoard(): Board { return { id: 'b1', name: 'Launch' } }
```

## 3. Literal Unions for String Enums

- Use string literal unions for fixed values instead of plain `string` or `enum`.

```typescript
type DueState = 'overdue' | 'due-this-week' | 'no-date'

function filterCardsByDueState(cards: Card[], dueState: DueState): Card[] { ... }
```

## 4. No Untyped Collections

- Avoid bare `[]`, `{}` or `Map` without type parameters when the type is not inferred.
- Always specify: `string[]`, `Map<ColumnId, Card[]>`, `Set<LabelId>`.

## 5. CI Integration

- The type check command in `testing-guidelines.md` (`npm run typecheck`) must be part of CI.
- All type errors must be resolved before merge.
- `"strict": true` stays on in `tsconfig.json`.
