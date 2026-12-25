// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  VALID_PACKAGE_SCRIPTS,
  createValidPagesWorkflow,
  findFixtureBuildStep,
  listCodesAndMessages,
} from './create-valid-pages-workflow'
import { checkPagesWorkflow } from './pages-workflow-check'

function expectOnlyProblem(workflow: unknown, errorCode: string, message: string): void {
  const problems = checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS)
  expect(listCodesAndMessages(problems)).toEqual([{ errorCode, message }])
}

// Removing setup-node or the upload step may also report its input rule; nothing else may appear.
const REQUIRED_STEPS_WITH_ALLOWED_EXTRA_CODES: [string, string[]][] = [
  ['actions/checkout', []],
  ['actions/setup-node', ['NODE_VERSION_WRONG']],
  ['npm ci', []],
  ['npm run format:check', []],
  ['npm run lint', []],
  ['npm run typecheck', []],
  ['npm run test', []],
  ['npm run build', []],
  ['actions/upload-pages-artifact', ['UPLOAD_PATH_WRONG']],
]

describe('checkPagesWorkflow build rules', () => {
  it('test_AC_1_valid_workflow_has_no_problems', () => {
    expect(checkPagesWorkflow(createValidPagesWorkflow(), VALID_PACKAGE_SCRIPTS)).toEqual([])
  })

  it.each(REQUIRED_STEPS_WITH_ALLOWED_EXTRA_CODES)(
    'test_AC_1_rejects_build_without_%s',
    (requiredStep, allowedExtraCodes) => {
      const workflow = createValidPagesWorkflow()
      const removedStep = findFixtureBuildStep(workflow, requiredStep)
      workflow.jobs.build.steps = workflow.jobs.build.steps.filter((step) => step !== removedStep)
      const problems = listCodesAndMessages(checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS))
      expect(problems).toContainEqual({
        errorCode: 'BUILD_STEP_MISSING',
        message: `build job is missing the step '${requiredStep}'.`,
      })
      const otherCodes = problems
        .filter((problem) => problem.errorCode !== 'BUILD_STEP_MISSING')
        .map((problem) => problem.errorCode)
      expect(otherCodes.filter((code) => !allowedExtraCodes.includes(code))).toEqual([])
      expect(problems.filter((problem) => problem.errorCode === 'BUILD_STEP_MISSING')).toHaveLength(
        1,
      )
    },
  )

  it('test_AC_1_rejects_test_e2e_standing_in_for_test', () => {
    const workflow = createValidPagesWorkflow()
    findFixtureBuildStep(workflow, 'npm run test').run = 'npm run test:e2e'
    expectOnlyProblem(
      workflow,
      'BUILD_STEP_MISSING',
      "build job is missing the step 'npm run test'.",
    )
  })

  it('test_AC_1_rejects_typecheck_before_lint', () => {
    const workflow = createValidPagesWorkflow()
    const lintStep = findFixtureBuildStep(workflow, 'npm run lint')
    const typecheckStep = findFixtureBuildStep(workflow, 'npm run typecheck')
    lintStep.run = 'npm run typecheck'
    typecheckStep.run = 'npm run lint'
    expectOnlyProblem(
      workflow,
      'BUILD_STEP_OUT_OF_ORDER',
      "build job runs 'npm run typecheck' before 'npm run lint'; required order: " +
        'actions/checkout, actions/setup-node, npm ci, npm run format:check, npm run lint, ' +
        'npm run typecheck, npm run test, npm run build, actions/upload-pages-artifact.',
    )
  })

  it.each([
    ['build', { path: 'build' }],
    ['./dist', { path: './dist' }],
    ['none', undefined],
  ])('test_AC_1_rejects_upload_path_%s', (got, uploadInputs) => {
    const workflow = createValidPagesWorkflow()
    findFixtureBuildStep(workflow, 'actions/upload-pages-artifact').with = uploadInputs
    expectOnlyProblem(
      workflow,
      'UPLOAD_PATH_WRONG',
      `actions/upload-pages-artifact must upload path 'dist'; got '${got}'.`,
    )
  })

  it.each(['build', 'deploy'])('test_AC_1_rejects_workflow_missing_only_the_%s_job', (jobId) => {
    const workflow = createValidPagesWorkflow()
    workflow.jobs = Object.fromEntries(Object.entries(workflow.jobs).filter(([id]) => id !== jobId))
    expectOnlyProblem(workflow, 'JOB_MISSING', `workflow must have a job named '${jobId}'.`)
  })

  it('test_AC_1_rejects_other_deploy_action', () => {
    const workflow = createValidPagesWorkflow()
    workflow.jobs.deploy.steps = [{ uses: 'peaceiris/actions-gh-pages@v4' }]
    expectOnlyProblem(
      workflow,
      'DEPLOY_ACTION_MISSING',
      'deploy job must use actions/deploy-pages.',
    )
  })

  it('test_AC_1_accepts_raised_action_majors', () => {
    const workflow = createValidPagesWorkflow()
    findFixtureBuildStep(workflow, 'actions/checkout').uses = 'actions/checkout@v9'
    workflow.jobs.deploy.steps = [{ uses: 'actions/deploy-pages@v9' }]
    expect(checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS)).toEqual([])
  })

  it('test_AC_1_null_input_reports_both_jobs_missing_without_throwing', () => {
    const problems = checkPagesWorkflow(null, VALID_PACKAGE_SCRIPTS)
    expect(listCodesAndMessages(problems)).toEqual(
      expect.arrayContaining([
        { errorCode: 'JOB_MISSING', message: "workflow must have a job named 'build'." },
        { errorCode: 'JOB_MISSING', message: "workflow must have a job named 'deploy'." },
      ]),
    )
  })
})
