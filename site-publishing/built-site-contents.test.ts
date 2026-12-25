// @vitest-environment node
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { buildSiteIntoTempFolder, removeBuiltSite } from './build-site-into-temp-folder'

// Longer than the child build's own 110 s limit, so a slow build reports that clearer error.
const BUILD_HOOK_TIMEOUT_MS = 150_000
let builtSitePath = ''

beforeAll(() => {
  builtSitePath = buildSiteIntoTempFolder()
}, BUILD_HOOK_TIMEOUT_MS)

afterAll(() => {
  if (builtSitePath) removeBuiltSite(builtSitePath)
})

describe('built site', () => {
  it('test_AC_2_top_level_holds_exactly_index_html_assets_CNAME_and_health_json', () => {
    const topLevelEntries = readdirSync(builtSitePath, { withFileTypes: true })
      .map((entry) => (entry.isDirectory() ? `${entry.name}/` : entry.name))
      .sort()

    expect(topLevelEntries).toEqual(['CNAME', 'assets/', 'health.json', 'index.html'])
  })

  it('test_AC_2_holds_no_markdown_file_anywhere', () => {
    const markdownPaths = readdirSync(builtSitePath, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.name.toLowerCase().endsWith('.md'))
      .map((entry) => entry.name)

    expect(markdownPaths).toEqual([])
  })
})

// F7 AC-3: the files GitHub Pages serves, checked in the same build.
function readBuiltFile(relativePath: string): string {
  return readFileSync(join(builtSitePath, relativePath), 'utf8')
}

function listIndexHtmlAssetUrls(tagName: 'script' | 'link', attribute: 'src' | 'href'): string[] {
  const tags = readBuiltFile('index.html').match(new RegExp(`<${tagName}\\b[^>]*>`, 'g')) ?? []
  return (
    tags
      .filter((tag) => tagName === 'script' || /(?<=\s)rel=["']stylesheet["']/.test(tag))
      // (?<=\s) so data-src= or data-href= never count as the real attribute.
      .map((tag) => new RegExp(`(?<=\\s)${attribute}=["']([^"']+)["']`).exec(tag)?.[1])
      .filter((url): url is string => url !== undefined)
  )
}

describe('F7: published site files', () => {
  it('test_AC_3_cname_trimmed_is_todo_vaqcorp_com', () => {
    expect(readBuiltFile('CNAME').trim()).toBe('todo.vaqcorp.com')
  })

  it('test_AC_3_health_json_parses_to_status_ok', () => {
    expect(JSON.parse(readBuiltFile('health.json'))).toEqual({ status: 'ok' })
  })

  it.each([
    ['script', 'src'],
    ['link', 'href'],
  ] as const)('test_AC_3_every_%s_%s_points_at_an_existing_asset', (tagName, attribute) => {
    const assetUrls = listIndexHtmlAssetUrls(tagName, attribute)
    expect(assetUrls.length).toBeGreaterThan(0)
    for (const assetUrl of assetUrls) {
      expect(assetUrl.startsWith('/assets/'), assetUrl).toBe(true)
      expect(existsSync(join(builtSitePath, assetUrl.slice(1))), assetUrl).toBe(true)
    }
  })
})
