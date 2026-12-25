// Rules that catch ways a broken build could still go live: a deploy that does not wait for
// build, checks after the upload, skipped or hidden failures, widened rights, filtered pushes.
import { REQUIRED_BUILD_STEPS, matchesRequiredStep } from './pages-workflow-build-rules.ts'
import {
  findWorkflowJob,
  listRunLines,
  type PagesWorkflowShape,
  type WorkflowJob,
  type WorkflowProblem,
} from './pages-workflow-shape.ts'

const MAIN_BRANCH_CONDITION = "github.ref == 'refs/heads/main'"
const RUNS_AFTER_FAILURE_PATTERN = /\b(always|failure|cancelled)\(\)/
const IGNORED_FAILURE_PATTERN = /\|\|\s*(true|:|exit 0)\s*(#.*)?$/

function findDeployProblems(deploy: WorkflowJob): WorkflowProblem[] {
  const problems: WorkflowProblem[] = []
  const context = { jobId: 'deploy' }
  if (!deploy.needs.includes('build')) {
    const message = "deploy job must have 'needs: build' so a failed build never publishes."
    problems.push({ errorCode: 'DEPLOY_NEEDS_BUILD_MISSING', message, context })
  }
  const condition = deploy.condition ?? ''
  if (!condition.includes(MAIN_BRANCH_CONDITION)) {
    const message = `deploy job must have 'if: ${MAIN_BRANCH_CONDITION}' so only main publishes.`
    problems.push({ errorCode: 'DEPLOY_NOT_MAIN', message, context })
  }
  if (RUNS_AFTER_FAILURE_PATTERN.test(condition)) {
    const message = `deploy job has 'if: ${condition}', so it would publish even when build fails.`
    problems.push({ errorCode: 'DEPLOY_RUNS_ALWAYS', message, context })
  }
  return problems
}

function findBuildSkipProblems(build: WorkflowJob): WorkflowProblem[] {
  const problems: WorkflowProblem[] = []
  if (build.condition !== undefined) {
    const message = `job 'build' has 'if: ${build.condition}', so it could be skipped.`
    problems.push({ errorCode: 'BUILD_STEP_CONDITIONAL', message, context: { jobId: 'build' } })
  }
  const uploadIndex = build.steps.findIndex((step) =>
    matchesRequiredStep(step, 'actions/upload-pages-artifact'),
  )
  build.steps.forEach((step, index) => {
    const context = { jobId: 'build', stepLabel: step.label }
    const isRequired = REQUIRED_BUILD_STEPS.some((required) => matchesRequiredStep(step, required))
    if (isRequired && step.condition !== undefined) {
      const message = `'${step.label}' in job 'build' has 'if: ${step.condition}', so it could be skipped.`
      problems.push({ errorCode: 'BUILD_STEP_CONDITIONAL', message, context })
    }
    if (uploadIndex >= 0 && index > uploadIndex && step.run !== undefined) {
      const message =
        `step '${step.label}' in job 'build' runs after actions/upload-pages-artifact; ` +
        'every check must run before the upload.'
      problems.push({ errorCode: 'CHECK_AFTER_UPLOAD', message, context })
    }
  })
  return problems
}

function findHiddenFailureProblems(job: WorkflowJob): WorkflowProblem[] {
  const problems: WorkflowProblem[] = []
  const { jobId } = job
  if (job.continueOnError) {
    const message = `job '${jobId}' has continue-on-error: true, so its failure would not stop the publish.`
    problems.push({ errorCode: 'CONTINUE_ON_ERROR', message, context: { jobId } })
  }
  if (job.hasOwnPermissions) {
    const message = `job '${jobId}' sets its own permissions; only the top-level permissions are allowed.`
    problems.push({ errorCode: 'JOB_PERMISSIONS_SET', message, context: { jobId } })
  }
  for (const step of job.steps) {
    const context = { jobId, stepLabel: step.label }
    if (step.continueOnError) {
      const message =
        `step '${step.label}' in job '${jobId}' has continue-on-error: true, ` +
        'so its failure would not stop the publish.'
      problems.push({ errorCode: 'CONTINUE_ON_ERROR', message, context })
    }
    if (listRunLines(step).some((line) => IGNORED_FAILURE_PATTERN.test(line))) {
      const message = `step '${step.label}' in job '${jobId}' ends a command in '|| true', which hides its failure.`
      problems.push({ errorCode: 'FAILURE_IGNORED', message, context })
    }
  }
  return problems
}

/** Post: one problem per bypass found, [] when none. Rules for a missing build or deploy job
 *  are skipped (the build rules already report JOB_MISSING). */
export function findBypassRuleProblems(workflow: PagesWorkflowShape): WorkflowProblem[] {
  const problems: WorkflowProblem[] = []
  if (workflow.pushFiltersPaths) {
    const message = 'on.push must not filter by paths, so every push to main publishes.'
    problems.push({ errorCode: 'TRIGGER_PATHS_FILTERED', message, context: {} })
  }
  const deploy = findWorkflowJob(workflow, 'deploy')
  if (deploy) problems.push(...findDeployProblems(deploy))
  const build = findWorkflowJob(workflow, 'build')
  if (build) problems.push(...findBuildSkipProblems(build))
  return [...problems, ...workflow.jobs.flatMap(findHiddenFailureProblems)]
}
