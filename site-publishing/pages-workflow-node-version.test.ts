// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  VALID_PACKAGE_SCRIPTS,
  createValidPagesWorkflow,
  findFixtureBuildStep,
  listCodesAndMessages,
} from './create-valid-pages-workflow'
import { checkPagesWorkflow } from './pages-workflow-check'

function checkWithSetupNodeInputs(setupInputs: Record<string, unknown>) {
  const workflow = createValidPagesWorkflow()
  findFixtureBuildStep(workflow, 'actions/setup-node').with = setupInputs
  return checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS)
}

describe('checkPagesWorkflow Node version rule', () => {
  it.each(['20', '23', '220', '>=22', '22.x.1'])('test_AC_1_rejects_node_version_%s', (version) => {
    expect(listCodesAndMessages(checkWithSetupNodeInputs({ 'node-version': version }))).toEqual([
      {
        errorCode: 'NODE_VERSION_WRONG',
        message: `build job must set up Node 22; got '${version}'.`,
      },
    ])
  })

  it('test_AC_1_rejects_missing_node_version_as_none', () => {
    expect(listCodesAndMessages(checkWithSetupNodeInputs({ cache: 'npm' }))).toEqual([
      { errorCode: 'NODE_VERSION_WRONG', message: "build job must set up Node 22; got 'none'." },
    ])
  })

  // An unquoted 22.10 in YAML parses as the number 22.1, so only strings are accepted.
  it('test_AC_1_rejects_node_version_given_as_a_number', () => {
    const problems = checkWithSetupNodeInputs({ 'node-version': 22 })
    expect(problems.map((problem) => problem.errorCode)).toEqual(['NODE_VERSION_WRONG'])
  })

  it.each(['22', '22.x', '22.10', '22.10.0'])('test_AC_1_accepts_node_version_%s', (version) => {
    expect(checkWithSetupNodeInputs({ 'node-version': version })).toEqual([])
  })
})
