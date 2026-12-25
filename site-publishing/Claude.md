# site-publishing/

Checks that keep the published site (todo.vaqcorp.com) holding only what it should.
Runs in Node (tests and the Vite build), never in the browser app.

## Files
- `public-files-rules.ts` — `checkPublicFilesForPublishing(paths)`: pure check that
  `public/` holds exactly `CNAME` and `health.json`; names any extra or missing file
- `public-files-build-guard.ts` — `listPublicFolderFiles`, `assertPublicFolderPublishable`
  and `guardPublicFilesOnBuild()`: Vite plugin (in `vite.config.ts`) that stops `vite build`
  when `public/` fails the check
- `pages-workflow-check.ts` — `checkPagesWorkflow(parsedWorkflow, packageScripts)`: pure check
  of `.github/workflows/deploy-pages.yml`; `[]` means safe to publish, else `WorkflowProblem`s
- `pages-workflow-shape.ts` — problem types and `readPagesWorkflowShape` (any value in, never throws)
- `pages-workflow-build-rules.ts` — what must be there: triggers, permissions, jobs, ordered
  build steps, Node 22, upload `dist`, `actions/deploy-pages`, real npm scripts
- `pages-workflow-bypass-rules.ts` — ways a broken build could still publish: no `needs: build`,
  checks after the upload, `continue-on-error`, `|| true`, `if:` on build steps, `always()` on
  deploy, job-level permissions, push path filters
- `index.ts` — exports only `guardPublicFilesOnBuild` (the one thing `vite.config.ts` uses);
  tests import the other files directly
- `build-site-into-temp-folder.ts` — test helper: runs `vite build` into a temp folder
- `create-valid-pages-workflow.ts`, `read-real-pages-workflow.ts` — test helpers (fixtures,
  and the real workflow parsed with `yaml`); never exported from `index.ts`
- `*.test.ts` — unit and integration tests for the checks and the built site

## Notes for agents
- Every file in `public/` is published; only CNAME and health.json belong there.
- The Pages check imports nothing: `vite.config.ts` imports this folder, and the Docker dev
  server has its own node_modules. Only tests may import `yaml`.
- `src/` and `site-publishing/` never import each other.
