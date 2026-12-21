# Type Safety Specification

Strong typing reduces ambiguity for both humans and AI agents.

## 1. Function Signatures

- **All exported functions must have type annotations** for parameters and return values.
- Never use `any`; if an untyped value is unavoidable, use `unknown` and narrow it,
  with a comment explaining why.

```typescript
// Bad
function processData(data) {
  // ...
}

// Good
function markTaskDone(taskId: number): Task {
  // ...
}

// Acceptable (with justification)
function parseFormBody(body: unknown): TaskForm {
  // unknown: form posts arrive untyped; narrowed below
  // ...
}
```

## 2. Prefer Structured Types

- Use `type` / `interface` over loose `Record<string, unknown>` objects.
- Structured types provide self-documenting schemas agents can parse.

```typescript
// Bad
function getTask(): Record<string, unknown> {
  return { id: 1, title: 'Buy milk' }
}

// Good
interface Task {
  id: number
  title: string
  done: boolean
  createdAt: string
}

function getTask(): Task {
  return { id: 1, title: 'Buy milk', done: false, createdAt: '2026-01-01T00:00:00Z' }
}
```

## 3. Literal Types for String Enums

- Use string literal unions for fixed string values instead of plain `string`.
- This enables static analysis and IDE autocomplete.

```typescript
type AppEnv = 'development' | 'test' | 'production'

function describeAppEnv(appEnv: AppEnv): string {
  // ...
}
```

## 4. No Untyped Collections

- Avoid `any[]` and untyped `Map` / `Set`.
- Always specify: `string[]`, `Map<string, number>`, `Set<number>`.

## 5. CI Integration

- The type check command in `testing-guidelines.md` (`npx tsc --noEmit`) must pass.
- All type errors must be resolved before merge.
- `"strict": true` stays on in `tsconfig.json`.
