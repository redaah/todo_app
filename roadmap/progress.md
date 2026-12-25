# Progress

## 2026-12-24 — sprint-zero
- Set up React + Vite + TypeScript (Dexie, @dnd-kit, vitest, Playwright); `./init.sh` starts it on :5173 (host port overridable with `APP_PORT`)
- Next: add ideas with the `backlog` skill (`backlog add product-definition.md`)

## 2026-12-24 — sprint-001 autopilot run (stopped)
Sprint status: stopped (not every item passed). Checks on sprint/001 (F8 and F1 merged), app on APP_PORT=5174:
- ./init.sh: app started, /health.json answered.
- Unit and integration (vitest): 64 passed, 196 failed of 260 tests (25 of 129 suites passed). Every F8 and F1 test passes. All failures are in tests of items not built here yet (F7, F2, F3, F4, F5, F6, F9): missing modules or missing UI. No real break.
- Lint (eslint): clean. Format (prettier --check): clean.
- Type check (tsc --noEmit): 106 errors in 48 files, all in not-yet-built items' test files and fixtures, plus F7's test-only helper site-publishing/read-real-pages-workflow.ts (needs yaml, which F7 adds). Expected.
- E2E (Playwright): 15 passed, 34 failed of 49. All F1 and F8 specs pass, and F7's built-site-preview guard passes. The 34 failures are columns (F2), cards (F3), card editor and labels (F4), due dates, checklists, filters and backup specs of items not built here. Expected.

Items:
- F8: passed (round 1)
- F1: passed (round 1)
- F7: not passed. Branch sprint/001-F7 (6 commits, T1 to T6), worktree ../kanban_app-sprint-001-F7. Built, but the locked test `test_AC_1_rejects_typecheck_before_lint` in site-publishing/pages-workflow-build-rules.test.ts is wrong: it swaps lint and typecheck with two `findFixtureBuildStep` lookups, and the second lookup finds the step just changed, so the fixture ends up equal to the valid workflow. `test_AC_1_valid_workflow_has_no_problems` requires that workflow to give `[]`, so both cannot pass. Probes confirmed it (deleted). Suggested test fix: find both steps first, then change them (or swap by index). Small differences from roadmap/designs/F7-code-design.md: `permissions` is `Record<string,string> | string`; adds `pushFiltersPaths`, `WorkflowJob.hasOwnPermissions`, `WorkflowStep.condition`; job-level `if:` gives a BUILD_STEP_CONDITIONAL message about job 'build'; pages-workflow-build-rules.ts trimmed to 150 lines. Workflow .github/workflows/deploy-pages.yml, yaml@^2 devDependency, docs updated.
- F2: not passed. Plan conflict: roadmap/sprints/sprint-001/designs/F2-columns.md line 92 says the empty board drops F1's "This board has no columns yet." but F1's locked tests/boards-create.spec.ts lines 35 and 49 still expect it. columns-empty-state.tsx line 20 shows both sentences, so the checker rejects it on design copy. A person must pick: (a) change F1's test to the new copy, then remove the extra sentence (one line), or (b) change F2-columns.md to keep F1's sentence. Everything else in F2 passed the checker.
- F3: not passed. Not started: it depends on F2, whose code is only on branch sprint/001-F2 (commits 22d36f0..d210059), not in the F3 worktree (based on f0289f3). Unblock: once F2 passes and merges into sprint/001, recreate or rebase the F3 worktree and run F3 again, or merge sprint/001-F2 into sprint/001-F3 if a person approves.
- F4, F9, F5, F6: not run (they come after F3).

Next: a person decides the F7 test fix and the F2 copy conflict; then rerun /autopilot.

## 2026-12-24 — sprint-001 autopilot rerun (stopped)
Rerun after f44be22 fixed two plan mistakes (F7's lint/typecheck swap test; F1's boards-create spec now expects F2's empty-board sentence). Sprint status: stopped (not every item passed). Checks on sprint/001 (F8, F1, F7, F2 merged), app on APP_PORT=5174:
- ./init.sh: app started, /health.json answered.
- Unit and integration (vitest): 199 passed, 180 failed of 379 tests. Every F8, F1, F7 and F2 test passes. All failing files belong to items not passed yet: F3 (cards), F4 (labels, card editor), F9 (due dates, checklists, local dates), F5 (filters, local-week-end), F6 (backups, all-boards queries, confirm-dialog tone). Missing modules or missing UI. No real break.
- Lint (eslint): clean. Format (prettier --check): clean.
- Type check (tsc --noEmit): 82 errors in 35 files, all in test and fixture files of items not built yet. Expected.
- E2E (Playwright): 25 passed, 24 failed of 49. All F1, F2, F7 and F8 specs pass. The 24 failures are cards-add/cards-move (F3), card-editor-edit and card-labels-attach (F4), checklist-progress and due-date-overdue (F9), board-filters (F5) and backup-export-import (F6). Expected.

Items:
- F7: passed (round 1)
- F2: passed (round 1)
- F3: not passed — needs_human. 3 tests in src/components/cards/add-card-form.test.tsx check for something that can never happen, whatever the code does: refuses_a_blank_title, refuses_a_121_characters_title and a_failed_write_shows_couldnt_save. Each ends with `expect(await database.table('cards').toArray()).toEqual(SEEDED_CARDS)`. SEEDED_CARDS lists [todo-1, doing-1], but Dexie's toArray() returns rows sorted by id, so doing-1 comes first. The stored rows match; only the order differs. Proof: a scratch script (since deleted) seeded the two rows into a fresh database and prints ['doing-1', 'todo-1']. Suggested test fix: compare without order, or put doing-1 first in SEEDED_CARDS. Everything else these tests check passes. Tests not edited. All 10 tasks built on sprint/001-F3 (10 `feat(F3): ...` commits), not merged. Differences from the design: BoardCardOrderProvider takes a `columns` prop (column names in announcements); new helper src/components/cards/card-drag-state.ts keeps use-board-card-order.ts under 150 lines; useBoardDragMonitor events carry `isKeyboardDrag` so the one-frame anti-bounce guard applies only to pointer drags; verticalListSortingStrategy exported from services/drag-and-drop; column-list.tsx skips scrollTo when missing (jsdom); .claude/specs/e2e-flows.md split into .claude/specs/e2e-flows/ (app-and-boards.md, columns.md, cards.md) with the index left in e2e-flows.md; column-card-titles.tsx deletion landed in the T6 commit, not T9 (final tree correct).
- F4: not passed — waiting: an item it depends on has not passed
- F9: not passed — waiting: an item it depends on has not passed
- F5: not passed — waiting: an item it depends on has not passed
- F6: not passed — waiting: an item it depends on has not passed

Next: a person fixes the order check in F3's add-card-form tests; then rerun /autopilot.

## 2026-12-24 — sprint-001 autopilot rerun 2 (stopped)
Rerun after b1790a9 fixed F3's add-card-form test (stored cards compared in id order, as Dexie returns them). Sprint status: stopped (not every item passed). Checks on sprint/001 (F8, F1, F7, F2, F3 merged), app on APP_PORT=5174:
- ./init.sh: app started, /health.json answered.
- Unit and integration (vitest): 237 passed, 160 failed of 397 tests (62 of 142 suites passed). Every F8, F1, F7, F2 and F3 test passes. All 47 failing files belong to items not passed yet: F4 (card editor, labels, label queries), F9 (due dates, checklists, local dates), F5 (filters, local-week-end, card-tile-meta-row), F6 (backups, all-boards queries, confirm-dialog tone). Missing modules or missing UI. No real break.
- Lint (eslint): clean. Format (prettier --check): clean.
- Type check (tsc --noEmit): errors only in test and fixture files of F4, F9, F5 and F6 (missing modules and exports). No errors in built code. Expected.
- E2E (Playwright): 37 passed, 12 failed of 49. All F1, F2, F3 (cards-add, cards-move incl. touch), F7 and F8 specs pass. Failures: card-editor-edit (5) and card-labels-attach (2) for F4, checklist-progress and due-date-overdue for F9, board-filters (2) for F5, backup-export-import for F6. Expected.

Items:
- F3: passed (round 2)
- F4: not passed — I made no code changes this round. The two failures come from the test file, which is locked, not from the F4 code. I read tests/card-labels-attach.spec.ts and the checker is right. At lines 56-57, 69, 85 and 108-109 it reads the whole Dexie 'labels' table with readLanesRows(page, 'labels') and expects it to hold only the new label: toEqual([...one row...]), toHaveLength(1), and const [urgent] takes the first row. But the openColumnBoard helper first opens F1's sample board 'Product launch', which adds 5 labels (Design, Urgent, Docs, Engineering, Marketing; see src/components/boards/sample-board-content.ts). F1 is merged and its AC-1 requires at least 3 labels on that board. The F4 code writes the right row (boardId COLUMN_BOARD_ID, 'Urgent'/'Docs', red), so changing the code cannot make these checks pass. Fix needed from a person: in tests/card-labels-attach.spec.ts, keep only rows where boardId === COLUMN_BOARD_ID before every labels check (lines 56-57, 69, 85, 108). The other option is to clear the sample board's labels in the test setup. Then unlock the file or re-plan F4 and rerun the checker. Do not change F1's seeding.
- F9: not passed — waiting: an item it depends on has not passed
- F5: not passed — waiting: an item it depends on has not passed
- F6: not passed — waiting: an item it depends on has not passed

Next: a person fixes the labels filter in F4's tests/card-labels-attach.spec.ts; then rerun /autopilot.

## 2026-12-24 — sprint-001 autopilot rerun 3 (done)
Rerun after 9a4f3cc fixed F4's tests/card-labels-attach.spec.ts to read only the test board's labels. Sprint status: done (every item passed). Checks on sprint/001 (all 9 items merged: F8, F1, F7, F2, F3, F4, F9, F5, F6), app on APP_PORT=5174:
- ./init.sh: app started, /health.json answered.
- Unit and integration (vitest): 584 passed, 0 failed of 584 tests (76 of 76 files).
- Lint (eslint): clean. Format (prettier --check): clean.
- Type check (tsc --noEmit): clean, 0 errors.
- E2E (Playwright): 49 passed, 0 failed of 49.
- No failing tests, so no real breaks and no expected failures.

Items:
- F4: passed (round 1)
- F9: passed (round 1)
- F5: passed (round 1)
- F6: passed (round 1)

Deploy notes from the checkers: F4 shows a label create failure but does not log it (card save does); src/components/board-filters/board-filter-bar.module.css is 157 lines (over the 150-line guideline).

Next: run /deploy to review, test and push sprint/001.

## 2026-12-25 — /deploy of sprint/001 (ready to ship)
Cleanup, review, security check and doc sync on sprint/001, then the full checks with the app on APP_PORT=5174:
- ./init.sh: app started, /health.json answered.
- Unit and integration (vitest): 589 passed, 0 failed, 0 skipped (80 files).
- Lint, format check and type check: clean.
- E2E (Playwright): 49 passed, 0 failed, 0 skipped.

Changes made during deploy:
- Cleanup: index.ts files export only what other folders import; helpers used in one file are no longer exported; board-filter-bar.module.css (157 lines) and tests/helpers/card-drag-gestures.ts (152 lines) split.
- Security: backup import refuses files over 20 MB before reading them.
- Review fixes: a failed board delete keeps the dialog open with "Couldn't delete. Try again."; a database that cannot open shows a message instead of a blank page; a failure while counting boards before import shows "Import failed; your boards are unchanged"; board and column delete ignore a second click; a failed label create is logged (F4 checker note).
- Backlog items F1-F9 marked done in roadmap/backlog.json (this sprint has no GitHub issues). CHANGELOG.md started.

Left for later: live board queries only log a read error (no on-screen message); a file the browser cannot read is reported as "not a Lanes export"; F1's inline field error lacks the "!" icon from the screen spec; .claude/specs/glossary.md is 183 lines; tests/Claude.md misses about 8 spec files.
