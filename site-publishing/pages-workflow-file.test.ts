// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { checkPagesWorkflow } from './pages-workflow-check'
import { readRealPagesWorkflow } from './read-real-pages-workflow'

type YamlMap = Record<string, unknown>
interface YamlStep {
  uses?: string
  run?: string
  with?: YamlMap
}

const REQUIRED_BUILD_STEPS = [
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

const { workflow, packageScripts } = readRealPagesWorkflow()
const root = workflow as YamlMap
const jobs = (root.jobs ?? {}) as Record<string, YamlMap>
const buildSteps = (jobs.build?.steps ?? []) as YamlStep[]
const allRunLines = Object.values(jobs)
  .flatMap((job) => (job.steps ?? []) as YamlStep[])
  .flatMap((step) => allLinesOf(step))

function stepMatches(step: YamlStep, required: string): boolean {
  if (required.startsWith('actions/')) return (step.uses ?? '').startsWith(`${required}@`)
  return allLinesOf(step).some((line) => line === required || line.startsWith(`${required} `))
}

function allLinesOf(step: YamlStep): string[] {
  return (step.run ?? '').split('\n').map((line) => line.trim())
}

function findBuildStep(required: string): YamlStep | undefined {
  return buildSteps.find((step) => stepMatches(step, required))
}

describe('.github/workflows/deploy-pages.yml', () => {
  it('test_AC_1_runs_on_push_to_main_and_on_workflow_dispatch', () => {
    const triggers = (root.on ?? {}) as YamlMap
    const branches = ((triggers.push ?? {}) as YamlMap).branches
    expect(Array.isArray(branches)).toBe(true)
    expect(branches).toContain('main')
    expect(Object.keys(triggers)).toContain('workflow_dispatch')
  })

  it('test_AC_1_has_build_and_deploy_jobs', () => {
    expect(Object.keys(jobs)).toEqual(expect.arrayContaining(['build', 'deploy']))
  })

  it('test_AC_1_permissions_are_exactly_contents_read_pages_write_id_token_write', () => {
    expect(root.permissions).toEqual({ contents: 'read', pages: 'write', 'id-token': 'write' })
  })

  it('test_AC_1_build_runs_every_required_step_in_order', () => {
    const positions = REQUIRED_BUILD_STEPS.map((required) =>
      buildSteps.findIndex((step) => stepMatches(step, required)),
    )
    expect(positions.every((position) => position >= 0)).toBe(true)
    expect(positions).toEqual([...positions].sort((left, right) => left - right))
  })

  it('test_AC_1_build_sets_up_node_22_as_a_string', () => {
    const nodeVersion = findBuildStep('actions/setup-node')?.with?.['node-version']
    expect(typeof nodeVersion).toBe('string')
    expect(nodeVersion).toMatch(/^22(\.x|\.\d+(\.\d+)?)?$/)
  })

  it('test_AC_1_build_uploads_dist', () => {
    expect(findBuildStep('actions/upload-pages-artifact')?.with?.path).toBe('dist')
  })

  it('test_AC_1_deploy_uses_actions_deploy_pages', () => {
    const deploySteps = (jobs.deploy?.steps ?? []) as YamlStep[]
    expect(deploySteps.some((step) => (step.uses ?? '').startsWith('actions/deploy-pages@'))).toBe(
      true,
    )
  })

  it('test_AC_1_every_npm_run_script_exists_in_package_json', () => {
    const calledScripts = allRunLines.flatMap((line) =>
      [...line.matchAll(/\bnpm run ([A-Za-z0-9:_.-]+)/g)].map((match) => match[1] ?? ''),
    )
    expect(calledScripts.length).toBeGreaterThan(0)
    expect(calledScripts.filter((script) => !Object.hasOwn(packageScripts, script))).toEqual([])
  })

  it('test_AC_2_the_real_workflow_passes_the_check', () => {
    expect(checkPagesWorkflow(workflow, packageScripts)).toEqual([])
  })
})
