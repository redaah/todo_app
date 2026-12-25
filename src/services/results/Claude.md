# src/services/results/

The shared `Result<T>` type that rule checks return instead of throwing.

## Files

- `index.ts` — public API: `Result`, `acceptValue`, `refuseWithError`
- `result.ts` — the types (`Result`, `AppError`) and two small builders

## Conventions

- `AppError.errorCode` is a stable UPPER_SNAKE code (`BOARD_NAME_LENGTH`); `message` is the
  exact text shown to the user.
