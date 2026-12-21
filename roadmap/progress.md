# Progress

## 2026-12-18 — sprint-zero
- Set up TypeScript + Hono + SQLite (node:sqlite) in Docker; `./init.sh` starts it on :3000
- Next: add ideas with the `backlog` skill

## 2026-12-18 — sprint-001 (autopilot)
- Goal: users can see, add and complete tasks, and their tasks survive a restart
- F1: passed (round 1)
- F2: passed (round 1)
- F3: passed (round 1)
- F4: passed (round 1)
- Final check on sprint/001: vitest 78/78 across 19 files; Playwright 5/5; eslint, tsc and prettier clean
- Sprint status: done

## 2026-12-18 — deploy sprint/001
- Branch: sprint/001 (base: main), ready to ship; not merged
- Items done: F1, F2, F3, F4
- Review fixes: 64 KiB cap on POST /tasks (413), unreadable form body → 400, non-SQLite file fails at open, exact e2e label match, Node >=22.13 <23
- Docs synced; ADR-001 to ADR-005 added
- Tests: vitest 81/81 across 20 files; Playwright 5/5; eslint, tsc, prettier and build clean
