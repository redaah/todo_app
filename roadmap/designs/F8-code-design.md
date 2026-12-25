# F8 — Keep internal notes out of the published site (code design)

Written by code-architect during sprint-plan (sprint 001).

## Problem
Vite copies every file in `public/` to the site root (dev server and `dist/`), so `public/Claude.md` would go
live. Fix: move the note out, describe `public/` in `.claude/CLAUDE.md`, exempt `public/` from the
every-folder-has-a-Claude.md rule, and add a machine check that `public/` holds exactly `CNAME` and `health.json`.

## Approach
- **Pure check** in a new top-level folder `site-publishing/` (not `src/`: `tsconfig.build.json` checks `src/`
  with browser types only; not `tests/`: Playwright's testDir). F7 puts its workflow check here too.
- **Build guard**: a small Vite plugin runs the check on `public/` at the start of every `vite build` and stops
  the build with the same message, so the check has a real caller. Assumed: in scope (~25 lines).
- **AC-2 runs the Vite CLI in a child process** (`NODE_ENV=production`) into a fresh `mkdtemp` folder outside
  the repo. Assumed: CLI, not the in-process `build()` API (vitest sets `NODE_ENV=test`).
- **Docs use fixed short phrases** so AC-3 is machine-checkable (see "AC-3 doc contract").

## File operations
Create:
- `site-publishing/public-files-rules.ts` — pure check, constant, types
- `site-publishing/public-files-build-guard.ts` — file lister (`readdirSync(dir, { recursive: true, withFileTypes: true })`,
  every entry that is not a directory, so symlinks count), `assertPublicFolderPublishable` + Vite plugin
- `site-publishing/index.ts` — re-exports the public API (not the test helper)
- `site-publishing/Claude.md` — purpose, files, note "every file in `public/` is published; only CNAME and health.json belong there"
Modify:
- `vite.config.ts` — `plugins: [react(), guardPublicFilesOnBuild()]` from `./site-publishing/index.ts`
- `.claude/CLAUDE.md` — folder map (exact lines below)
- `.claude/specs/folder-structure.md` — Rule 1 and Core Folders line
- `.claude/specs/architecture.md` §6, `.claude/specs/documentation-guidelines.md` §1 — add the `public/` exception
- `llms.txt`, `llms-full.txt` — add `site-publishing/`; update the folder-rule and `public/` lines
Delete:
- `public/Claude.md`

## Interfaces
```ts
// site-publishing/public-files-rules.ts
export const PUBLISHED_PUBLIC_FILES: readonly string[] = ['CNAME', 'health.json']
export interface PublicFilesError {
  errorCode: 'PUBLIC_FILES_NOT_PUBLISHABLE'
  message: string
  context: { unexpectedPaths: string[]; missingPaths: string[] }
}
export type PublicFilesCheckResult = { ok: true } | { ok: false; error: PublicFilesError }
/** Pre: paths relative to public/, '/'-separated, no leading './'.
 *  Post: ok only when the set of paths is exactly PUBLISHED_PUBLIC_FILES (case-sensitive; duplicates ignored). */
export function checkPublicFilesForPublishing(relativePaths: readonly string[]): PublicFilesCheckResult
// site-publishing/public-files-build-guard.ts
/** Non-directory entries (hidden, nested, symlinks), relative '/'-separated, sorted. */
export function listPublicFolderFiles(rootFolderPath: string): string[]
export function assertPublicFolderPublishable(publicFolderPath: string): void // throws Error(check message)
/** name 'lanes:guard-public-files', apply 'build'; reads publicDir in configResolved, asserts in buildStart (this.error). */
export function guardPublicFilesOnBuild(): Plugin
```
Exact messages (lists sorted, joined with `', '`; unexpected part first, then one space, then missing part):
- `public/ holds files that must not be published: Claude.md. Keep only CNAME and health.json there.`
- `public/ is missing required files: health.json.`

Flow: `vite build` → `guardPublicFilesOnBuild` → `assertPublicFolderPublishable(publicDir)` → `listPublicFolderFiles`
→ `checkPublicFilesForPublishing`. `src/` and `site-publishing/` never import each other.

## AC-3 doc contract
- `.claude/CLAUDE.md`: exactly one line matches `/^public\/\s/`; it contains `health.json`, `CNAME`, `published`:
  `public/               # published as-is to the site root: health.json, CNAME only (no notes here)`
  Also add `site-publishing/      # public-files check + build guard (Claude.md inside)`. No other line starts with `public/`.
- `.claude/specs/folder-structure.md`: the text of Rule 1 (from the line starting `1. ` under `## Rules` up to the
  line starting `2. `) contains `` `public/` ``. New Rule 1 adds: "and `public/` (Vite publishes every file there;
  `.claude/CLAUDE.md` describes it)". Core Folders: ``- `public/` — static files published as-is to the site root (only `health.json`, `CNAME`; no `Claude.md`).``

## Tests to write (test-designer)
All vitest files start with `// @vitest-environment node`.
- `site-publishing/public-files-rules.test.ts` — AC-1: the two failing lists (messages name `Claude.md` / `health.json`);
  both problems in one message; `cname`, `nested/x.txt`, `.DS_Store` unexpected; errorCode and context filled.
  Disk case walks `public/` with its own `readdirSync(..., { recursive: true, withFileTypes: true })` (not the walker
  under test) and asserts ok and exactly `['CNAME','health.json']`.
- `site-publishing/public-files-build-guard.test.ts` — lister: fixture `a.txt`, `.hidden`, `sub/b.md`, empty `empty/`,
  a symlink `link` → `['.hidden','a.txt','link','sub/b.md']`; assert throws naming `Claude.md` on a bad fixture, no throw on
  a good one; plugin `name`, `apply === 'build'`, and the hooks: call `configResolved({ publicDir: badFixture })` then
  `buildStart` with a `this.error` spy → called with the check message (good fixture → not called).
- `site-publishing/built-site-contents.test.ts` — AC-2: top-level entries exactly `CNAME, assets/, health.json, index.html`; no `.md` anywhere.
- `site-publishing/public-folder-docs.test.ts` — AC-3 per the doc contract.
- `tests/health.spec.ts` — AC-4: keep `/health.json`; add `GET /Claude.md` body does not contain `# public/` (no status assertion: Vite may fall back to index.html).

## Test setup choices
- `vitest.config.ts` include adds `site-publishing/**/*.test.ts`; `tsconfig.json` include adds `site-publishing`.
- Shared test helper (test-designer owns it, F7 reuses it): `site-publishing/build-site-into-temp-folder.ts` with
  `buildSiteIntoTempFolder(): string` (child `node node_modules/vite/bin/vite.js build --outDir <mkdtemp> --emptyOutDir
  --logLevel error`, cwd repo root, `env: { ...process.env, NODE_ENV: 'production' }`, child `timeout: 110_000`, rethrow with stderr; removes
  its temp folder if the build fails) and `removeBuiltSite(path)`.
  Called once per file in `beforeAll` (120 s timeout), removed in `afterAll`.
- Never build into `dist/` or anywhere in the working tree (Docker mounts it live). Fixtures in `mkdtemp` folders, removed in `afterEach`/`afterAll`.
- `src/test-setup.ts` (fake-indexeddb, jest-dom matchers, RTL cleanup) also loads for node-env files; the
  test-designer confirms it loads there and, if not, guards it or splits vitest `projects`.
- AC-4 runs against the running app: `env APP_PORT=5174 npx playwright test tests/health.spec.ts`; no restart.
  The app must be served from the checkout under test (Docker mounts the folder `./init.sh` ran in), so a
  worktree build runs `./init.sh` from that worktree first.

## Risks
- Lister skipping dotfiles or symlinks → the AC-1 disk test walks on its own; lister has `.hidden` and symlink fixtures.
- `NODE_ENV=test` leaking into the build → child process with `NODE_ENV=production`.
- Empty folder in `public/` → AC-2's exact top-level list catches it. `.DS_Store` on a Mac fails the build (intended).

## Tasks
- T1 (S) Pure public-files check and the site-publishing folder — `site-publishing/public-files-rules.ts`, `index.ts`, `Claude.md`
- T2 (S) File lister and build guard plugin; register in vite.config.ts — `public-files-build-guard.ts`, `index.ts`, `vite.config.ts`
- T3 (S) Delete public/Claude.md, describe public/ in .claude/CLAUDE.md, exempt public/ in specs, update llms files

## Second opinion (gemini-4-argon, kimi-k3.1-pro) — how each point was handled
- Setup file in node env: applied as a test-setup check (it imports only fake-indexeddb, jest-dom, RTL cleanup).
- Worktree vs Docker mount for AC-4: applied (note under Test setup choices).
- Config owners: rejected, already listed (vitest include, tsconfig include; ESLint already lints the whole repo).
- Fold the walker into the guard, count symlinks: applied (one file fewer).
- Keep host env, clean up on failure, child timeout: applied. Fixture cleanup: applied.
- Wrong walker expectation `sub/b`: rejected, the design already says `sub/b.md`.
- Test the plugin hooks: applied (configResolved + buildStart with a `this.error` spy). Guard kept as prevention.
