// @vitest-environment node
// AC-2: the deploy job's `if` must publish only from main and never after a failed build.
import { describe, expect, it } from 'vitest'
import {
  VALID_PACKAGE_SCRIPTS,
  createValidPagesWorkflow,
  listCodesAndMessages,
} from './create-valid-pages-workflow'
import { checkPagesWorkflow } from './pages-workflow-check'

const NOT_MAIN_MESSAGE =
  "deploy job must have 'if: github.ref == 'refs/heads/main'' so only main publishes."

function runsAlwaysMessage(condition: string): string {
  return `deploy job has 'if: ${condition}', so it would publish even when build fails.`
}

function checkWithDeployCondition(condition: string | undefined) {
  const workflow = createValidPagesWorkflow()
  workflow.jobs.deploy.if = condition
  if (condition === undefined) delete workflow.jobs.deploy.if
  return listCodesAndMessages(checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS)).sort(
    (left, right) => left.errorCode.localeCompare(right.errorCode),
  )
}

describe('checkPagesWorkflow deploy condition', () => {
  it('test_AC_2_rejects_deploy_without_main_check', () => {
    expect(checkWithDeployCondition(undefined)).toEqual([
      { errorCode: 'DEPLOY_NOT_MAIN', message: NOT_MAIN_MESSAGE },
    ])
  })

  it.each([
    "always() && github.ref == 'refs/heads/main'",
    "github.ref == 'refs/heads/main' || always()",
    "!cancelled() && github.ref == 'refs/heads/main'",
    "failure() && github.ref == 'refs/heads/main'",
  ])('test_AC_2_rejects_deploy_if_%s', (condition) => {
    expect(checkWithDeployCondition(condition)).toEqual([
      { errorCode: 'DEPLOY_RUNS_ALWAYS', message: runsAlwaysMessage(condition) },
    ])
  })

  it.each(['always()', 'failure()'])('test_AC_2_rejects_bare_deploy_if_%s', (condition) => {
    expect(checkWithDeployCondition(condition)).toEqual([
      { errorCode: 'DEPLOY_NOT_MAIN', message: NOT_MAIN_MESSAGE },
      { errorCode: 'DEPLOY_RUNS_ALWAYS', message: runsAlwaysMessage(condition) },
    ])
  })
})
