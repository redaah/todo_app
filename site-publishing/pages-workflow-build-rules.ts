// Rules that say what a publishable Pages workflow must contain: triggers, permissions,
// jobs, the ordered build steps, Node 22, the upload path, the deploy action, real npm scripts.
import {
  findWorkflowJob,
  listRunLines,
  type PagesWorkflowShape,
  type WorkflowJob,
  type WorkflowProblem,
  type WorkflowStep,
} from './pages-workflow-shape.ts'

/** The build job's steps, in the order they must run. `actions/...` entries match `uses`. */
export const REQUIRED_BUILD_STEPS: readonly string[] = [
  'actions/checkout',
  'actions/setup-node',
  'npm ci',
  'npm run format:check',
  'npm run lint',
  'npm run typecheck',
  'npm run test',
  'npm run build',
  'actions/upload-pages-artifact',
]

/** The exact top-level permissions, written as describePermissions writes them. */
const EXPECTED_PERMISSIONS = 'contents: read, id-token: write, pages: write'
const NODE_22_PATTERN = /^22(\.x|\.\d+(\.\d+)?)?$/
const NPM_RUN_PATTERN = /\bnpm run ([A-Za-z0-9:_.-]+)/g

/** Post: true when `uses` names the action (any version) or a run line is the command,
 *  alone or followed by a space ('npm run test || true' matches, 'npm run test:e2e' does not). */
export function matchesRequiredStep(step: WorkflowStep, required: string): boolean {
  if (required.startsWith('actions/')) return (step.uses ?? '').startsWith(`${required}@`)
  return listRunLines(step).some((line) => line === required || line.startsWith(`${required} `))
}

function findRequiredStep(job: WorkflowJob, required: string): WorkflowStep | undefined {
  return job.steps.find((step) => matchesRequiredStep(step, required))
}

function describePermissions(permissions: Record<string, string> | string): string {
  if (typeof permissions === 'string') return permissions
  const entries = Object.entries(permissions).sort(([left], [right]) => left.localeCompare(right))
  return entries.length === 0
    ? 'none'
    : entries.map(([key, value]) => `${key}: ${value}`).join(', ')
}

function findTriggerAndPermissionProblems(workflow: PagesWorkflowShape): WorkflowProblem[] {
  const problems: WorkflowProblem[] = []
  if (!workflow.pushBranches.includes('main')) {
    const message = "workflow must run on push to main (on.push.branches must include 'main')."
    problems.push({ errorCode: 'TRIGGER_PUSH_MAIN_MISSING', message, context: {} })
  }
  if (!workflow.hasWorkflowDispatch) {
    const message = 'workflow must run on workflow_dispatch so it can be started by hand.'
    problems.push({ errorCode: 'TRIGGER_DISPATCH_MISSING', message, context: {} })
  }
  if (describePermissions(workflow.permissions) !== EXPECTED_PERMISSIONS) {
    const message =
      'permissions must be exactly contents: read, pages: write, id-token: write; ' +
      `got ${describePermissions(workflow.permissions)}.`
    problems.push({ errorCode: 'PERMISSIONS_WRONG', message, context: {} })
  }
  return problems
}

function findBuildStepOrderProblems(build: WorkflowJob): WorkflowProblem[] {
  const problems: WorkflowProblem[] = []
  let latest: { position: number; label: string } | undefined
  let orderReported = false // one out-of-order report is enough to fix the order
  for (const required of REQUIRED_BUILD_STEPS) {
    const position = build.steps.findIndex((step) => matchesRequiredStep(step, required))
    const step = build.steps[position]
    if (!step) {
      const message = `build job is missing the step '${required}'.`
      problems.push({ errorCode: 'BUILD_STEP_MISSING', message, context: { jobId: 'build' } })
      continue
    }
    if (latest && position < latest.position && !orderReported) {
      orderReported = true
      const message =
        `build job runs '${step.label}' before '${latest.label}'; ` +
        `required order: ${REQUIRED_BUILD_STEPS.join(', ')}.`
      const context = { jobId: 'build', stepLabel: step.label }
      problems.push({ errorCode: 'BUILD_STEP_OUT_OF_ORDER', message, context })
    }
    if (!latest || position > latest.position) latest = { position, label: step.label }
  }
  return problems
}

function findBuildInputProblems(build: WorkflowJob): WorkflowProblem[] {
  const problems: WorkflowProblem[] = []
  const context = { jobId: 'build' }
  const setupNode = findRequiredStep(build, 'actions/setup-node')
  const nodeVersion = setupNode?.withInputs['node-version']
  if (setupNode && !(typeof nodeVersion === 'string' && NODE_22_PATTERN.test(nodeVersion))) {
    const message = `build job must set up Node 22; got '${String(nodeVersion ?? 'none')}'.`
    problems.push({ errorCode: 'NODE_VERSION_WRONG', message, context })
  }
  const upload = findRequiredStep(build, 'actions/upload-pages-artifact')
  const uploadPath = upload?.withInputs.path
  if (upload && uploadPath !== 'dist') {
    const message = `actions/upload-pages-artifact must upload path 'dist'; got '${String(uploadPath ?? 'none')}'.`
    problems.push({ errorCode: 'UPLOAD_PATH_WRONG', message, context })
  }
  return problems
}

function findMissingScriptProblems(
  workflow: PagesWorkflowShape,
  scripts: Readonly<Record<string, string>>,
): WorkflowProblem[] {
  return workflow.jobs.flatMap((job) =>
    job.steps.flatMap((step) => {
      const called = listRunLines(step).flatMap((line) =>
        [...line.matchAll(NPM_RUN_PATTERN)].map((match) => match[1] ?? ''),
      )
      return [...new Set(called)]
        .filter((script) => !Object.hasOwn(scripts, script))
        .map((script) => ({
          errorCode: 'NPM_SCRIPT_MISSING' as const,
          message: `step '${step.label}' in job '${job.jobId}' runs 'npm run ${script}' but package.json has no '${script}' script.`,
          context: { jobId: job.jobId, stepLabel: step.label },
        }))
    }),
  )
}

/** Pre: scripts is package.json's scripts map. Post: one problem per broken rule, [] when none.
 *  A missing build or deploy job gives JOB_MISSING and skips that job's own rules. */
export function findBuildRuleProblems(
  workflow: PagesWorkflowShape,
  scripts: Readonly<Record<string, string>>,
): WorkflowProblem[] {
  const problems = findTriggerAndPermissionProblems(workflow)
  for (const jobId of ['build', 'deploy'].filter((id) => !findWorkflowJob(workflow, id))) {
    const message = `workflow must have a job named '${jobId}'.`
    problems.push({ errorCode: 'JOB_MISSING', message, context: { jobId } })
  }
  const build = findWorkflowJob(workflow, 'build')
  if (build) problems.push(...findBuildStepOrderProblems(build), ...findBuildInputProblems(build))
  const deploy = findWorkflowJob(workflow, 'deploy')
  if (deploy && !findRequiredStep(deploy, 'actions/deploy-pages')) {
    const message = 'deploy job must use actions/deploy-pages.'
    problems.push({ errorCode: 'DEPLOY_ACTION_MISSING', message, context: { jobId: 'deploy' } })
  }
  return [...problems, ...findMissingScriptProblems(workflow, scripts)]
}
