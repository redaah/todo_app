// @vitest-environment node
// More AC-2 bypass fixtures: a check that can be skipped or whose failure is hidden, widened
// rights, filtered pushes, and a script the workflow calls that package.json lacks.
import { describe, expect, it } from 'vitest'
import {
  CHECK_COMMANDS,
  VALID_PACKAGE_SCRIPTS,
  createValidPagesWorkflow,
  findFixtureBuildStep,
  listCodesAndMessages,
} from './create-valid-pages-workflow'
import { checkPagesWorkflow } from './pages-workflow-check'

function expectOnlyProblem(
  workflow: unknown,
  errorCode: string,
  message: string,
  scripts = VALID_PACKAGE_SCRIPTS,
): void {
  expect(listCodesAndMessages(checkPagesWorkflow(workflow, scripts))).toEqual([
    { errorCode, message },
  ])
}

describe('checkPagesWorkflow skip rules', () => {
  it.each(CHECK_COMMANDS)('test_AC_2_rejects_if_on_the_%s_step', (command) => {
    const workflow = createValidPagesWorkflow()
    findFixtureBuildStep(workflow, command).if = "github.event_name == 'push'"
    expectOnlyProblem(
      workflow,
      'BUILD_STEP_CONDITIONAL',
      `'${command}' in job 'build' has 'if: github.event_name == 'push'', so it could be skipped.`,
    )
  })

  it('test_AC_2_rejects_if_on_the_build_job', () => {
    const workflow = createValidPagesWorkflow()
    workflow.jobs.build.if = "github.event_name == 'push'"
    const codes = checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS).map((p) => p.errorCode)
    expect(codes).toEqual(['BUILD_STEP_CONDITIONAL'])
  })

  it('test_AC_2_rejects_command_ending_in_or_true', () => {
    const workflow = createValidPagesWorkflow()
    findFixtureBuildStep(workflow, 'npm run test').run = 'npm run test || true'
    expectOnlyProblem(
      workflow,
      'FAILURE_IGNORED',
      "step 'npm run test || true' in job 'build' ends a command in '|| true', which hides its failure.",
    )
  })

  // The design fixes the '|| true' wording only, so these check the code and the step label.
  it.each(['npm run test || :', 'npm run test || exit 0', 'npm run test || true # note'])(
    'test_AC_2_rejects_ignored_failure_in_%s',
    (command) => {
      const workflow = createValidPagesWorkflow()
      findFixtureBuildStep(workflow, 'npm run test').run = command
      const problems = checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS)
      expect(problems.map((problem) => problem.errorCode)).toEqual(['FAILURE_IGNORED'])
      expect(problems[0]?.message.startsWith(`step '${command}' in job 'build'`)).toBe(true)
    },
  )

  it('test_AC_2_names_a_step_by_its_name_when_it_has_one', () => {
    const workflow = createValidPagesWorkflow()
    const lintStep = findFixtureBuildStep(workflow, 'npm run lint')
    lintStep.name = 'Lint the code'
    lintStep.if = 'success()'
    expectOnlyProblem(
      workflow,
      'BUILD_STEP_CONDITIONAL',
      "'Lint the code' in job 'build' has 'if: success()', so it could be skipped.",
    )
  })

  it('test_AC_2_rejects_job_level_permissions', () => {
    const workflow = createValidPagesWorkflow()
    workflow.jobs.deploy.permissions = 'write-all'
    expectOnlyProblem(
      workflow,
      'JOB_PERMISSIONS_SET',
      "job 'deploy' sets its own permissions; only the top-level permissions are allowed.",
    )
  })

  it.each(['paths', 'paths-ignore'])('test_AC_2_rejects_push_filtered_by_%s', (filterKey) => {
    const workflow = createValidPagesWorkflow()
    workflow.on.push = { branches: ['main'], [filterKey]: ['src/**'] }
    expectOnlyProblem(
      workflow,
      'TRIGGER_PATHS_FILTERED',
      'on.push must not filter by paths, so every push to main publishes.',
    )
  })

  it('test_AC_2_rejects_npm_script_missing_from_package_json', () => {
    const scriptsWithoutTypecheck = { ...VALID_PACKAGE_SCRIPTS }
    delete scriptsWithoutTypecheck.typecheck
    expectOnlyProblem(
      createValidPagesWorkflow(),
      'NPM_SCRIPT_MISSING',
      "step 'npm run typecheck' in job 'build' runs 'npm run typecheck' " +
        "but package.json has no 'typecheck' script.",
      scriptsWithoutTypecheck,
    )
  })
})
