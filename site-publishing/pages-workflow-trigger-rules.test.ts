// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  VALID_PACKAGE_SCRIPTS,
  createValidPagesWorkflow,
  listCodesAndMessages,
} from './create-valid-pages-workflow'
import { checkPagesWorkflow } from './pages-workflow-check'

const PUSH_MAIN_MESSAGE =
  "workflow must run on push to main (on.push.branches must include 'main')."
const PERMISSIONS_PREFIX =
  'permissions must be exactly contents: read, pages: write, id-token: write; got '

function expectOnlyProblem(workflow: unknown, errorCode: string, message: string): void {
  const problems = checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS)
  expect(listCodesAndMessages(problems)).toEqual([{ errorCode, message }])
}

describe('checkPagesWorkflow trigger and permission rules', () => {
  it('test_AC_1_rejects_missing_workflow_dispatch', () => {
    const workflow = createValidPagesWorkflow()
    delete workflow.on.workflow_dispatch
    expectOnlyProblem(
      workflow,
      'TRIGGER_DISPATCH_MISSING',
      'workflow must run on workflow_dispatch so it can be started by hand.',
    )
  })

  it.each([
    ['branches [dev]', { branches: ['dev'] }],
    ['branches-ignore [main]', { 'branches-ignore': ['main'] }],
  ])('test_AC_1_rejects_push_with_%s', (_case, push) => {
    const workflow = createValidPagesWorkflow()
    workflow.on.push = push
    expectOnlyProblem(workflow, 'TRIGGER_PUSH_MAIN_MISSING', PUSH_MAIN_MESSAGE)
  })

  it('test_AC_1_rejects_workflow_without_push_trigger', () => {
    const workflow = createValidPagesWorkflow()
    delete workflow.on.push
    expectOnlyProblem(workflow, 'TRIGGER_PUSH_MAIN_MISSING', PUSH_MAIN_MESSAGE)
  })

  it.each([
    [
      'an extra key, listed sorted',
      { contents: 'read', pages: 'write', 'id-token': 'write', actions: 'read' },
      'actions: read, contents: read, id-token: write, pages: write.',
    ],
    ['a missing id-token', { contents: 'read', pages: 'write' }, 'contents: read, pages: write.'],
    [
      'pages: read',
      { contents: 'read', pages: 'read', 'id-token': 'write' },
      'contents: read, id-token: write, pages: read.',
    ],
  ])('test_AC_1_rejects_permissions_with_%s', (_case, permissions, got) => {
    const workflow = createValidPagesWorkflow()
    workflow.permissions = permissions
    expectOnlyProblem(workflow, 'PERMISSIONS_WRONG', `${PERMISSIONS_PREFIX}${got}`)
  })

  it('test_AC_1_rejects_top_level_permissions_write_all', () => {
    const workflow = createValidPagesWorkflow()
    workflow.permissions = 'write-all'
    const problems = checkPagesWorkflow(workflow, VALID_PACKAGE_SCRIPTS)
    expect(problems.map((problem) => problem.errorCode)).toEqual(['PERMISSIONS_WRONG'])
    expect(problems[0]?.message.startsWith(PERMISSIONS_PREFIX)).toBe(true)
  })
})
