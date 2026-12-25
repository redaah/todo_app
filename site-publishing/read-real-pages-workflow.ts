// Test helper (owned by the tests, never exported from index.ts): reads the real workflow
// file and package.json scripts. Only tests may import `yaml`; the app and vite.config never do.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

const WORKFLOW_PATH = fileURLToPath(
  new URL('../.github/workflows/deploy-pages.yml', import.meta.url),
)
const PACKAGE_JSON_PATH = fileURLToPath(new URL('../package.json', import.meta.url))

export interface RealPagesWorkflow {
  workflow: unknown
  packageScripts: Record<string, string>
}

/** Post: the parsed workflow (YAML 1.2, so `on` stays the key 'on'; an empty file gives {}) and
 *  package.json scripts. Throws ENOENT when the workflow file does not exist. */
export function readRealPagesWorkflow(): RealPagesWorkflow {
  const parsed: unknown = parse(readFileSync(WORKFLOW_PATH, 'utf8'))
  const workflow = parsed ?? {}
  const packageJson = JSON.parse(readFileSync(PACKAGE_JSON_PATH, 'utf8')) as {
    scripts?: Record<string, string>
  }
  return { workflow, packageScripts: packageJson.scripts ?? {} }
}
