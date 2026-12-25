// Turns a parsed GitHub Actions workflow (any value) into the few facts the Pages checks need.
// Pure: no file reading, no YAML parsing, no npm imports (vite.config.ts imports this folder).

export type WorkflowProblemCode =
  | 'TRIGGER_PUSH_MAIN_MISSING'
  | 'TRIGGER_DISPATCH_MISSING'
  | 'PERMISSIONS_WRONG'
  | 'JOB_MISSING'
  | 'BUILD_STEP_MISSING'
  | 'BUILD_STEP_OUT_OF_ORDER'
  | 'NODE_VERSION_WRONG'
  | 'UPLOAD_PATH_WRONG'
  | 'DEPLOY_ACTION_MISSING'
  | 'NPM_SCRIPT_MISSING'
  | 'DEPLOY_NEEDS_BUILD_MISSING'
  | 'CHECK_AFTER_UPLOAD'
  | 'CONTINUE_ON_ERROR'
  | 'FAILURE_IGNORED'
  | 'DEPLOY_RUNS_ALWAYS'
  | 'DEPLOY_NOT_MAIN'
  | 'BUILD_STEP_CONDITIONAL'
  | 'JOB_PERMISSIONS_SET'
  | 'TRIGGER_PATHS_FILTERED'

export interface WorkflowProblem {
  errorCode: WorkflowProblemCode
  message: string
  context: { jobId?: string; stepLabel?: string }
}

export interface WorkflowStep {
  label: string
  uses?: string
  run?: string
  condition?: string
  withInputs: Record<string, unknown>
  continueOnError: boolean
}

export interface WorkflowJob {
  jobId: string
  needs: string[]
  condition?: string
  continueOnError: boolean
  hasOwnPermissions: boolean
  steps: WorkflowStep[]
}

export interface PagesWorkflowShape {
  pushBranches: string[]
  pushFiltersPaths: boolean
  hasWorkflowDispatch: boolean
  /** A map of scope to access, or a shorthand string such as 'write-all'. */
  permissions: Record<string, string> | string
  jobs: WorkflowJob[]
}

type UnknownMap = Record<string, unknown>

function asMap(value: unknown): UnknownMap {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as UnknownMap)
    : {}
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined
}

function asStringList(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
}

/** GitHub treats anything but a literal false (or no value) as possibly true. */
function readContinueOnError(value: unknown): boolean {
  return value !== undefined && value !== null && value !== false
}

function readPermissions(value: unknown): Record<string, string> | string {
  if (typeof value === 'string') return value
  return Object.fromEntries(Object.entries(asMap(value)).map(([key, raw]) => [key, String(raw)]))
}

function labelStep(rawStep: UnknownMap, position: number): string {
  const name = asOptionalString(rawStep.name)
  const uses = asOptionalString(rawStep.uses)
  const firstRunLine = asOptionalString(rawStep.run)?.split('\n')[0]?.trim()
  return name ?? uses ?? (firstRunLine || `step ${position}`)
}

function readStep(rawValue: unknown, index: number): WorkflowStep {
  const rawStep = asMap(rawValue)
  return {
    label: labelStep(rawStep, index + 1),
    uses: asOptionalString(rawStep.uses),
    run: asOptionalString(rawStep.run),
    condition: asOptionalString(rawStep.if),
    withInputs: asMap(rawStep.with),
    continueOnError: readContinueOnError(rawStep['continue-on-error']),
  }
}

function readJob(jobId: string, rawValue: unknown): WorkflowJob {
  const rawJob = asMap(rawValue)
  const rawSteps = Array.isArray(rawJob.steps) ? rawJob.steps : []
  return {
    jobId,
    needs: asStringList(rawJob.needs),
    condition: asOptionalString(rawJob.if),
    continueOnError: readContinueOnError(rawJob['continue-on-error']),
    hasOwnPermissions: 'permissions' in rawJob,
    steps: rawSteps.map(readStep),
  }
}

/** Pre: none (any value). Post: never throws; missing or odd-typed parts read as empty. */
export function readPagesWorkflowShape(rawWorkflow: unknown): PagesWorkflowShape {
  const root = asMap(rawWorkflow)
  const triggers = asMap(root.on)
  const push = asMap(triggers.push)
  return {
    pushBranches: asStringList(push.branches),
    pushFiltersPaths: 'paths' in push || 'paths-ignore' in push,
    hasWorkflowDispatch: 'workflow_dispatch' in triggers,
    permissions: readPermissions(root.permissions),
    jobs: Object.entries(asMap(root.jobs)).map(([jobId, rawJob]) => readJob(jobId, rawJob)),
  }
}

/** Post: the job with this id, or undefined. */
export function findWorkflowJob(
  workflow: PagesWorkflowShape,
  jobId: string,
): WorkflowJob | undefined {
  return workflow.jobs.find((job) => job.jobId === jobId)
}

/** Post: the run text split into trimmed lines ([] for a uses step). */
export function listRunLines(step: WorkflowStep): string[] {
  return step.run === undefined ? [] : step.run.split('\n').map((line) => line.trim())
}
