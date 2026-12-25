// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  CHECK_COMMANDS,
  VALID_PACKAGE_SCRIPTS,
  createValidPagesWorkflow,
  findFixtureBuildStep,
  listCodesAndMessages,
} from './create-valid-pages-workflow'
import { checkPagesWorkflow } from './pages-workflow-check'

const NEEDS_BUILD_MESSAGE = "deploy job must have 'needs: build' so a failed build never publishes."

function expectOnlyProblem(workflow: unknown, errorCode: string, message: string): void {
  const problems = checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS)
  expect(listCodesAndMessages(problems)).toEqual([{ errorCode, message }])
}

describe('checkPagesWorkflow bypass rules', () => {
  it('test_AC_2_rejects_deploy_without_needs_build', () => {
    const workflow = createValidPagesWorkflow()
    delete workflow.jobs.deploy.needs
    expectOnlyProblem(workflow, 'DEPLOY_NEEDS_BUILD_MISSING', NEEDS_BUILD_MESSAGE)
  })

  it('test_AC_2_rejects_deploy_needing_another_job', () => {
    const workflow = createValidPagesWorkflow()
    workflow.jobs.deploy.needs = ['lint']
    expectOnlyProblem(workflow, 'DEPLOY_NEEDS_BUILD_MISSING', NEEDS_BUILD_MESSAGE)
  })

  it('test_AC_2_accepts_needs_written_as_a_list', () => {
    const workflow = createValidPagesWorkflow()
    workflow.jobs.deploy.needs = ['build']
    expect(checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS)).toEqual([])
  })

  // Moving a check past the upload also breaks the required order, so both codes appear.
  it.each(CHECK_COMMANDS)('test_AC_2_rejects_%s_after_the_upload', (command) => {
    const workflow = createValidPagesWorkflow()
    const build = workflow.jobs.build
    const movedStep = findFixtureBuildStep(workflow, command)
    build.steps = [...build.steps.filter((step) => step !== movedStep), movedStep]
    const problems = listCodesAndMessages(checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS))
    expect([...new Set(problems.map((problem) => problem.errorCode))].sort()).toEqual([
      'BUILD_STEP_OUT_OF_ORDER',
      'CHECK_AFTER_UPLOAD',
    ])
    expect(problems.filter((problem) => problem.errorCode === 'CHECK_AFTER_UPLOAD')).toEqual([
      {
        errorCode: 'CHECK_AFTER_UPLOAD',
        message:
          `step '${command}' in job 'build' runs after actions/upload-pages-artifact; ` +
          'every check must run before the upload.',
      },
    ])
  })

  it.each(CHECK_COMMANDS)('test_AC_2_rejects_continue_on_error_on_%s', (command) => {
    const workflow = createValidPagesWorkflow()
    findFixtureBuildStep(workflow, command)['continue-on-error'] = true
    expectOnlyProblem(
      workflow,
      'CONTINUE_ON_ERROR',
      `step '${command}' in job 'build' has continue-on-error: true, ` +
        'so its failure would not stop the publish.',
    )
  })

  it.each(['true', '${{ true }}'])('test_AC_2_rejects_step_continue_on_error_%s', (value) => {
    const workflow = createValidPagesWorkflow()
    findFixtureBuildStep(workflow, 'npm run lint')['continue-on-error'] = value
    expectOnlyProblem(
      workflow,
      'CONTINUE_ON_ERROR',
      "step 'npm run lint' in job 'build' has continue-on-error: true, " +
        'so its failure would not stop the publish.',
    )
  })

  it('test_AC_2_accepts_step_continue_on_error_false', () => {
    const workflow = createValidPagesWorkflow()
    findFixtureBuildStep(workflow, 'npm run lint')['continue-on-error'] = false
    expect(checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS)).toEqual([])
  })

  it.each([true, '${{ true }}'])('test_AC_2_rejects_job_continue_on_error_%s', (value) => {
    const workflow = createValidPagesWorkflow()
    workflow.jobs.build['continue-on-error'] = value
    expectOnlyProblem(
      workflow,
      'CONTINUE_ON_ERROR',
      "job 'build' has continue-on-error: true, so its failure would not stop the publish.",
    )
  })
})
