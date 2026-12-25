# F7: Publish the site to GitHub Pages (code design)

Written by code-architect during sprint-plan (sprint 001), saved in short form. Depends on F8 (`site-publishing/`
folder, vitest and tsconfig includes, helper `site-publishing/build-site-into-temp-folder.ts`).

## Approach
- Workflow `.github/workflows/deploy-pages.yml`: job `build` (checkout, setup-node 22 with npm cache, `npm ci`,
  `format:check`, `lint`, `typecheck`, `test`, `build`, `actions/upload-pages-artifact` path `dist`) and job
  `deploy` (`needs: build`, `if: github.ref == 'refs/heads/main'`, environment `github-pages`, `actions/deploy-pages`). Triggers: push to `main` and
  `workflow_dispatch`. Permissions exactly `contents: read, pages: write, id-token: write`. Concurrency group
  `pages`, `cancel-in-progress: false`. Action majors may be raised; the check matches only the part before `@`.
- Machine check: pure `checkPagesWorkflow(rawWorkflow, packageScripts): WorkflowProblem[]` in `site-publishing/`.
  `[]` means publishable. No file reading, no YAML parsing, no npm imports (F8 makes `vite.config.ts` import
  `site-publishing/index.ts`; the Docker dev server has its own node_modules volume).
- YAML parsing only in tests, with devDependency `yaml@^2` (YAML 1.2, so `on` stays the string `'on'`).
- The vitest suite runs the check; CI runs `npm run test`, so the check guards CI itself.
- AC-3 adds tests to F8's `built-site-contents.test.ts` (one build per file); they may pass at once (guard tests).
- AC-4 builds into a temp folder and starts its own `npm run preview -- --outDir <tmp>` with `APP_PORT=<free port>`
  set only in the child's env. Never touches the APP_PORT port (default 5173; 5174 here), the Docker app, `dist/` or `playwright.config.ts`.
  `vite.config.ts` does not change (`strictPort` makes a port clash fail loudly).
- Folder notes `.github/Claude.md` and `.github/workflows/Claude.md` (Actions loads only .yml/.yaml).

## Files
- Create: `.github/workflows/deploy-pages.yml`, `.github/Claude.md`, `.github/workflows/Claude.md`,
  `site-publishing/pages-workflow-shape.ts`, `pages-workflow-build-rules.ts`, `pages-workflow-bypass-rules.ts`,
  `pages-workflow-check.ts`.
- Modify: `package.json` + lock (`yaml@^2` dev), `site-publishing/index.ts` (re-export `checkPagesWorkflow`,
  `WorkflowProblem`, `WorkflowProblemCode`), `site-publishing/Claude.md`, `.claude/CLAUDE.md` (folder map line
  `.github/workflows/    # deploy-pages.yml: check, build, publish to GitHub Pages (Claude.md inside)`; site-publishing
  line `# public-files check, build guard, Pages workflow check (Claude.md inside)`; Production line names the
  workflow), `.claude/specs/folder-structure.md`, `tests/Claude.md` (the preview spec starts its own server),
  `README.md` "Publishing" (Pages source = GitHub Actions; set the custom domain `todo.vaqcorp.com` in Pages
  settings, the `CNAME` file in the artifact is kept as a harmless copy; DNS; check `/health.json`), `llms.txt`, `llms-full.txt`.

## Interfaces (`site-publishing/pages-workflow-shape.ts` and friends)
```ts
export type WorkflowProblemCode =
  | 'TRIGGER_PUSH_MAIN_MISSING' | 'TRIGGER_DISPATCH_MISSING' | 'PERMISSIONS_WRONG' | 'JOB_MISSING'
  | 'BUILD_STEP_MISSING' | 'BUILD_STEP_OUT_OF_ORDER' | 'NODE_VERSION_WRONG' | 'UPLOAD_PATH_WRONG'
  | 'DEPLOY_ACTION_MISSING' | 'NPM_SCRIPT_MISSING' | 'DEPLOY_NEEDS_BUILD_MISSING' | 'CHECK_AFTER_UPLOAD'
  | 'CONTINUE_ON_ERROR' | 'FAILURE_IGNORED' | 'DEPLOY_RUNS_ALWAYS' | 'DEPLOY_NOT_MAIN' | 'BUILD_STEP_CONDITIONAL'
  | 'JOB_PERMISSIONS_SET' | 'TRIGGER_PATHS_FILTERED'
export interface WorkflowProblem { errorCode: WorkflowProblemCode; message: string; context: { jobId?: string; stepLabel?: string } }
export interface WorkflowStep { label: string; uses?: string; run?: string; withInputs: Record<string, unknown>; continueOnError: boolean }
export interface WorkflowJob { jobId: string; needs: string[]; condition?: string; continueOnError: boolean; steps: WorkflowStep[] }
export interface PagesWorkflowShape { pushBranches: string[]; hasWorkflowDispatch: boolean; permissions: Record<string, string>; jobs: WorkflowJob[] }
export function readPagesWorkflowShape(rawWorkflow: unknown): PagesWorkflowShape   // never throws
export function findBuildRuleProblems(w: PagesWorkflowShape, scripts: Readonly<Record<string, string>>): WorkflowProblem[]
export function findBypassRuleProblems(w: PagesWorkflowShape): WorkflowProblem[]
export function checkPagesWorkflow(raw: unknown, scripts: Readonly<Record<string, string>>): WorkflowProblem[] // build rules, then bypass rules
```
Step label = `name ?? uses ?? first line of run ?? step <n>`. Missing `build`/`deploy` job → `JOB_MISSING` (job rules for it skipped;
other codes such as trigger codes may also appear). `continue-on-error`: anything but literal `false` counts as true.

## Matching rules
- Required build steps in order: `actions/checkout`, `actions/setup-node`, `npm ci`, `npm run format:check`,
  `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `actions/upload-pages-artifact`.
  `uses` matches on `<label>@`; `run` matches when a trimmed line equals the command or starts with it plus a space
  (`npm run test || true` matches, `npm run test:e2e` does not). Order uses each step's first match.
- Node: `node-version` must be a string (an unquoted `22.10` parses as 22.1) and match `/^22(\.x|\.\d+(\.\d+)?)?$/`. Upload path exactly `'dist'`.
- npm scripts: `/\bnpm run ([A-Za-z0-9:_.-]+)/g` over every run. Ignored failure: line matches `/\|\|\s*(true|:|exit 0)\s*(#.*)?$/`.
- Check after upload: any run step after the first upload step in `build`. Always: deploy `if` contains `always()`, `failure()` or `cancelled()` (any of them can publish after a failed build).
  `needs` (string or array) must include `build`. Deploy `if` must include `github.ref == 'refs/heads/main'`. Any
  `if` on the build job or a required build step, any job-level `permissions`, and `paths`/`paths-ignore` on push are
  problems.

## Exact messages (`<label>` = step label, `<got>` = actual value or `none`)
- TRIGGER_PUSH_MAIN_MISSING: `workflow must run on push to main (on.push.branches must include 'main').`
- TRIGGER_DISPATCH_MISSING: `workflow must run on workflow_dispatch so it can be started by hand.`
- PERMISSIONS_WRONG: `permissions must be exactly contents: read, pages: write, id-token: write; got <got>.`
  (`<got>` = entries sorted by key as `key: value`, joined with `', '`)
- JOB_MISSING: `workflow must have a job named '<jobId>'.`
- BUILD_STEP_MISSING: `build job is missing the step '<canonical label>'.`
- BUILD_STEP_OUT_OF_ORDER: `build job runs '<label>' before '<previous label>'; required order: actions/checkout,
  actions/setup-node, npm ci, npm run format:check, npm run lint, npm run typecheck, npm run test, npm run build,
  actions/upload-pages-artifact.` (one line)
- NODE_VERSION_WRONG: `build job must set up Node 22; got '<got>'.`
- UPLOAD_PATH_WRONG: `actions/upload-pages-artifact must upload path 'dist'; got '<got>'.`
- DEPLOY_ACTION_MISSING: `deploy job must use actions/deploy-pages.`
- NPM_SCRIPT_MISSING: `step '<label>' in job '<jobId>' runs 'npm run <script>' but package.json has no '<script>' script.`
- DEPLOY_NEEDS_BUILD_MISSING: `deploy job must have 'needs: build' so a failed build never publishes.`
- CHECK_AFTER_UPLOAD: `step '<label>' in job 'build' runs after actions/upload-pages-artifact; every check must run before the upload.`
- CONTINUE_ON_ERROR step: `step '<label>' in job '<jobId>' has continue-on-error: true, so its failure would not stop the publish.`
- CONTINUE_ON_ERROR job: `job '<jobId>' has continue-on-error: true, so its failure would not stop the publish.`
- FAILURE_IGNORED: `step '<label>' in job '<jobId>' ends a command in '|| true', which hides its failure.`
- DEPLOY_RUNS_ALWAYS: `deploy job has 'if: <condition>', so it would publish even when build fails.`
- DEPLOY_NOT_MAIN: `deploy job must have 'if: github.ref == 'refs/heads/main'' so only main publishes.`
- BUILD_STEP_CONDITIONAL: `'<label>' in job 'build' has 'if: <condition>', so it could be skipped.`
- JOB_PERMISSIONS_SET: `job '<jobId>' sets its own permissions; only the top-level permissions are allowed.`
- TRIGGER_PATHS_FILTERED: `on.push must not filter by paths, so every push to main publishes.`

## Tests to write (vitest files start with `// @vitest-environment node`)
- `site-publishing/pages-workflow-file.test.ts` (AC-1): parse the real file, check triggers, jobs, permissions,
  ordered build steps, Node 22, upload `dist`, deploy action, scripts exist; then `checkPagesWorkflow` → `[]`.
- `site-publishing/pages-workflow-build-rules.test.ts` (AC-1): one-change `structuredClone` fixtures, each gives
  exactly one code and message (drop dispatch, branches `[dev]`, extra permission, no deploy job, no lint step,
  lint/typecheck swapped, Node 20, upload `build`, other deploy action; `null` input → JOB_MISSING for both among the results; Node as a number).
- `site-publishing/pages-workflow-bypass-rules.test.ts` (AC-2): no `needs`, lint after upload, continue-on-error on
  a step and on the job, `|| true`, `|| :`, `|| exit 0`, `|| true # note`, `continue-on-error: ${{ true }}`, `if: always()`, deploy without the
  main check, `if:` on the lint step, job-level `permissions: write-all`, push `paths:`, missing `typecheck` script;
  `needs: [build]` still passes.
- `site-publishing/built-site-contents.test.ts` (AC-3, new tests in F8's file): CNAME = `todo.vaqcorp.com`, health.json = `{status:'ok'}`,
  every script src and stylesheet href in index.html starts `/assets/` and exists (at least one of each).
- `tests/built-site-preview.spec.ts` (AC-4; `test.setTimeout(150_000)` in `beforeAll`, handle stored outside the
  try so `afterAll` stops it): open `http://127.0.0.1:<previewPort>/`, collect console errors and
  pageerrors from before navigation; heading `Lanes` visible, errors `[]`.

## Test setup
- `site-publishing/read-real-pages-workflow.ts` → `{ workflow: unknown; packageScripts }` (uses `yaml`; never
  exported from index.ts).
- `tests/start-built-site-preview.ts` → `startBuiltSitePreview(): Promise<{ url; stop() }>`: build to temp folder,
  free port via `net.createServer().listen(0)`, spawn `npm run preview -- --outDir <tmp>` detached with APP_PORT
  overridden, poll `http://127.0.0.1:<port>` until 200 (30 s), `stop()` kills the process group (also on `exit`
  and SIGINT) and removes the folder. Shared state: none.
- Run from the repo root: `npx playwright test tests/built-site-preview.spec.ts` (the spec picks its own port).

## Risks
- `yaml` reaching `vite.config.ts` would crash the Docker dev server: the check imports nothing; noted in Claude.md.
- Prettier `format:check` covers YAML: implementer runs `npx prettier --check` on the workflow.

## Tasks
| id | title | files | size |
|----|-------|-------|------|
| T1 | Add yaml as a devDependency | package.json, package-lock.json | S |
| T2 | Workflow shape reader and problem types | site-publishing/pages-workflow-shape.ts | M |
| T3 | Workflow build rules | site-publishing/pages-workflow-build-rules.ts | M |
| T4 | Bypass rules, checkPagesWorkflow, index re-export | site-publishing/pages-workflow-bypass-rules.ts, pages-workflow-check.ts, index.ts | S |
| T5 | Pages workflow and .github folder notes | .github/workflows/deploy-pages.yml, .github/Claude.md, .github/workflows/Claude.md | S |
| T6 | Document publishing | site-publishing/Claude.md, .claude/CLAUDE.md, .claude/specs/folder-structure.md, tests/Claude.md, README.md, llms.txt, llms-full.txt | S |

Note: T1 installs `yaml`; tests that import it fail on the missing import until then (expected red step).

## Second opinion (haiku fallback; opencode models rate-limited)
Applied: hook timeout 150 s with safe cleanup; AC-3 merged into F8's build test (one build fewer); deploy limited to
main (`DEPLOY_NOT_MAIN`); new bypass codes for step/job `if`, expression `continue-on-error`, wider ignored-failure
pattern, job-level permissions and push path filters; `null` input asserts "among"; Node version must be a string;
README wording; run command without the absolute path; poll 127.0.0.1; preview killed on exit/SIGINT.
Rejected: favicon link (Chromium does not log a favicon 404 as a console error; add only if AC-4 shows one); merging
`pages-workflow-check.ts` into the bypass rules (one job per file). Checked, no issue: node-env setup (F8's node-env
tests ran), the lint-after-upload fixture calls `findBypassRuleProblems`.
