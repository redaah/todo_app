# Design by Contract Specification

Every significant function or method should define a **contract**.

## 1. Preconditions

Conditions that must be true before execution.

- examples:
  - “User ID must be non-empty.”
  - “Input array must not be null.”

## 2. Postconditions

Conditions that must be true after execution.

- examples:
  - “Return value is sorted ascending.”
  - “Database row was updated exactly once.”

## 3. Invariants

Properties that must remain true throughout.

- examples:
  - “Total balance of all accounts never becomes negative.”
  - “Cache key format remains consistent.”

## Implementation

- Use assertions, explicit checks, or typed contracts.
- Document contracts in docstrings or comments where appropriate.
- Contracts enable agents to:
  - auto-correct invalid code
  - reason about failures
  - iterate using "generate → test → fix" loops.

## 4. Standard Error Format

All error returns should follow a consistent structure:

```typescript
interface AppError {
  errorCode: string                    // Machine-readable: "TASK_NOT_FOUND"
  message: string                      // Human-readable: "Task with ID 123 not found"
  context?: Record<string, unknown>    // Debug info: { taskId: 123 }
}
```

- `errorCode`: Use SCREAMING_SNAKE_CASE values, be specific.
- `message`: Actionable, includes relevant values.
- `context`: Optional debug data; never expose secrets.

## 5. Assertion Placement

- **Validate at boundaries**: user input, API responses, file I/O.
- **Trust internal calls**: skip redundant checks between internal functions.
- Use types to enforce invariants; reserve assertions for runtime boundaries.

```typescript
// Good: validate at the route boundary
app.post('/tasks', async (c) => {
  const form = await c.req.parseBody()
  const title = validateTaskTitle(String(form.title ?? '')) // throws on bad input
  return createTaskAndRedirect(c, title) // No check needed here
})

// Internal function trusts caller
function insertTask(database: DatabaseSync, title: string): Task {
  // Assumes title is already validated
}
```

## 6. Return Type Contracts

Document when `undefined` is a valid return vs. an error condition:

```typescript
/** Returns undefined if the task doesn't exist (not an error). */
function findTaskById(taskId: number): Task | undefined {}

/** Throws TaskNotFoundError if the task doesn't exist. */
function getTaskById(taskId: number): Task {}
```

- Use `| undefined` when absence is expected and valid.
- Throw an error when absence indicates a problem.
