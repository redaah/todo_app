// Test helper (owned by the tests, not exported from index.ts): a parsed-YAML object of a
// publishable Pages workflow. Each rule test changes one thing in a fresh copy.

export const VALID_PACKAGE_SCRIPTS: Readonly<Record<string, string>> = {
  dev: 'vite',
  build: 'tsc -p tsconfig.build.json && vite build',
  preview: 'vite preview',
  test: 'vitest run',
  'test:e2e': 'playwright test',
  lint: 'eslint .',
  typecheck: 'tsc --noEmit',
  format: 'prettier --write .',
  'format:check': 'prettier --check .',
}

/** The build job's check commands, each of which must stop the publish when it fails. */
export const CHECK_COMMANDS: readonly string[] = [
  'npm run format:check',
  'npm run lint',
  'npm run typecheck',
  'npm run test',
  'npm run build',
]

export interface FixtureStep {
  name?: string
  id?: string
  uses?: string
  run?: string
  with?: Record<string, unknown>
  if?: string
  'continue-on-error'?: unknown
}

export interface FixtureJob {
  'runs-on': string
  needs?: string | string[]
  if?: string
  'continue-on-error'?: unknown
  permissions?: unknown
  environment?: unknown
  steps: FixtureStep[]
}

export interface FixtureWorkflow {
  name: string
  on: { push?: Record<string, unknown>; workflow_dispatch?: unknown }
  permissions: Record<string, string> | string
  concurrency: { group: string; 'cancel-in-progress': boolean }
  jobs: Record<string, FixtureJob>
}

/** Post: a new object each call; checkPagesWorkflow(it, VALID_PACKAGE_SCRIPTS) must be []. */
export function createValidPagesWorkflow(): FixtureWorkflow {
  return {
    name: 'Deploy to GitHub Pages',
    on: { push: { branches: ['main'] }, workflow_dispatch: null },
    permissions: { contents: 'read', pages: 'write', 'id-token': 'write' },
    concurrency: { group: 'pages', 'cancel-in-progress': false },
    jobs: {
      build: {
        'runs-on': 'ubuntu-latest',
        steps: [
          { uses: 'actions/checkout@v4' },
          { uses: 'actions/setup-node@v4', with: { 'node-version': '22', cache: 'npm' } },
          { run: 'npm ci' },
          { run: 'npm run format:check' },
          { run: 'npm run lint' },
          { run: 'npm run typecheck' },
          { run: 'npm run test' },
          { run: 'npm run build' },
          { uses: 'actions/upload-pages-artifact@v3', with: { path: 'dist' } },
        ],
      },
      deploy: {
        'runs-on': 'ubuntu-latest',
        needs: 'build',
        if: "github.ref == 'refs/heads/main'",
        environment: { name: 'github-pages', url: '${{ steps.deployment.outputs.page_url }}' },
        steps: [{ id: 'deployment', uses: 'actions/deploy-pages@v4' }],
      },
    },
  }
}

/** Drops `context` so tests compare only the code and the exact message. */
export function listCodesAndMessages(
  problems: readonly { errorCode: string; message: string }[],
): { errorCode: string; message: string }[] {
  return problems.map(({ errorCode, message }) => ({ errorCode, message }))
}

/** Pre: the build job has a step whose run or uses starts with `prefix`. */
export function findFixtureBuildStep(workflow: FixtureWorkflow, prefix: string): FixtureStep {
  const step = workflow.jobs.build?.steps.find((candidate) =>
    (candidate.run ?? candidate.uses ?? '').startsWith(prefix),
  )
  if (!step) throw new Error(`fixture has no build step starting with '${prefix}'`)
  return step
}
