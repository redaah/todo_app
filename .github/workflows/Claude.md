# .github/workflows/

GitHub Actions workflows. Actions loads only `.yml` and `.yaml` files, so this note is ignored.

## Files
- `deploy-pages.yml` — on every push to `main` (or a manual run): job `build` runs
  `npm ci`, `format:check`, `lint`, `typecheck`, `test` and `build` on Node 22, then uploads
  `dist/`; job `deploy` (`needs: build`, main only) publishes it to GitHub Pages at
  https://todo.vaqcorp.com/

## Notes for agents
- `site-publishing/pages-workflow-check.ts` checks this file's shape, and
  `site-publishing/pages-workflow-file.test.ts` runs that check in `npm run test`. Change the
  workflow and the check together.
- Every check must run before the upload and must be able to stop the publish: no
  `continue-on-error`, no `|| true`, no `if:` on build steps, no `always()` on deploy.
- Every `npm run <script>` here must exist in `package.json`.
