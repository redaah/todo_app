# Development Guidelines

How to build anything in this repo. Applies to every task.

The exact commands live in `.claude/CLAUDE.md` under "How to verify". Use those.

---

## Feedback Loop

After writing each file or module:

```
Write code → run tests, lint, type check → fix → next file
```

If the file renders HTML, also start the app (`./init.sh`) and check the page in a real
browser with Playwright before moving on.

**Never skip the checks.** Small errors pile up fast. In a sprint, the `checker` agent
runs them all again on its own.

---

## Sprint Task Execution

1. **Read the item** from `roadmap/sprints/sprint-NNN/sprint.json`.
2. **Check dependencies**: items it `depends_on` must be done.
3. **Follow the design** in the item's tasks, not your own plan.
4. **Never edit the tests.** They were written first; make them pass.
5. **Leave grading to the checker.** Only the `checker` agent sets `passes`.

Each sprint item is built in its own git worktree. Remove it once its work merges
(`worktree-hygiene.md`).

---

## Handling Review Feedback

1. Read the findings (checker `notes` in sprint.json, or the review output).
2. Fix critical ones first, then warnings.
3. After each fix, run tests, lint and type check.
4. If a fix touches HTML, check the page again with Playwright.
5. Report what was fixed and what remains.

---

## Validation Summary

When a piece of work is done, report:

```markdown
## Validation Summary
- Built: {features}
- Unit: X/Y · Integration: X/Y · E2E: X/Y or N/A
- Lint: PASS · Types: PASS
- Known issues: {none | list}
```

---

## Cleanup Before Done

- [ ] No dead code, unused imports, unused variables or functions
- [ ] No debug output or commented-out blocks
- [ ] No empty files or placeholder content
- [ ] New domain terms added to `glossary.md`; new flows added to `e2e-flows.md`

**Principle:** less code, fewer bugs. Git keeps the history.
