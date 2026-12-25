import { findBuildRuleProblems } from './pages-workflow-build-rules.ts'
import { findBypassRuleProblems } from './pages-workflow-bypass-rules.ts'
import { readPagesWorkflowShape, type WorkflowProblem } from './pages-workflow-shape.ts'

/**
 * Pre: rawWorkflow is the parsed YAML of .github/workflows/deploy-pages.yml (any value);
 * packageScripts is package.json's scripts map.
 * Post: never throws; [] means the workflow is safe to publish with. Otherwise build-rule
 * problems come first, then bypass-rule problems.
 */
export function checkPagesWorkflow(
  rawWorkflow: unknown,
  packageScripts: Readonly<Record<string, string>>,
): WorkflowProblem[] {
  const workflow = readPagesWorkflowShape(rawWorkflow)
  return [...findBuildRuleProblems(workflow, packageScripts), ...findBypassRuleProblems(workflow)]
}
