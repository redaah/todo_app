# Planning Guidelines

Rules for planning any change, whether in plan mode or through the lifecycle skills.

Sprint work is planned by the `backlog` skill (acceptance criteria) and the `sprint-plan`
skill (design and failing tests, written to `roadmap/sprints/sprint-NNN/sprint.json`).
The rules below apply there too.

---

## Acceptance Criteria Format

Write every acceptance criterion (AC) as Given/When/Then. Give each one a way to check it:

| Check | When to use |
|-------|-------------|
| Unit test | Pure logic, data changes, validation |
| Integration test | Routes called in-process, database queries, service calls |
| E2E (Playwright, real browser or real HTTP against `./init.sh`) | Pages, layout, user actions, the running app |

```markdown
## AC-1: User can add an item
Given the list page is open
When the user types a title and presses "Add"
Then the item appears in the list and is still there after a reload
→ Check: integration test + e2e
```

---

## Browser Check

If the change touches anything that renders HTML (templates, components, CSS layout,
code that writes HTML strings), the plan **must** include a browser check:

```markdown
## Browser check required: yes
- [ ] Page loads without console errors
- [ ] {AC-specific visual checks}
```

---

## Parallel Streams

For changes touching 6 or more files, list the parts that can be built at the same time:

```markdown
Stream A (backend): {files}
Stream B (frontend): {files}
Stream C (tests): {files}
Depends: C after A and B
```

---

## No Legacy Code

- Delete code that no longer has a purpose.
- No compatibility shims: migrate the callers instead.
- If more than half a file changes, rewrite it.

---

## Completeness Checklist

- [ ] **Problem** — what this solves
- [ ] **Scope** — what is in and out
- [ ] **Acceptance criteria** — all Given/When/Then, each with a check
- [ ] **Test mapping** — every AC has at least one test
- [ ] **File list** — files to create, change or delete
- [ ] **Browser flag** — set if any file renders HTML
- [ ] **Parallel streams** — listed if 6+ files
- [ ] **Glossary** — new domain terms added to `glossary.md`
- [ ] **Outcome-first** — steps say what to achieve, not how to type it
