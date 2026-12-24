# specs/

Browser test plans written by the Playwright **planner** agent
(`.claude/agents/playwright-test-planner.md`). The **generator** agent turns each plan
into tests in `tests/`. Not repo rules: those live in `.claude/specs/`.

## Conventions
- One Markdown plan per flow, named after the flow (`move-card-between-columns.md`).
- Plans describe steps and expected results in plain words; tests hold the code.
