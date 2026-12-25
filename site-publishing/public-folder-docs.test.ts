// @vitest-environment node
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// Exact phrases from roadmap/designs/F8-code-design.md ("AC-3 doc contract"); runs of
// spaces count as one so column alignment and line wrapping may change.
const CLAUDE_MD_PUBLIC_LINE =
  'public/ # published as-is to the site root: health.json, CNAME only (no notes here)'
const RULE_ONE_PUBLIC_EXEMPTION =
  'and `public/` (Vite publishes every file there; `.claude/CLAUDE.md` describes it)'

function collapseWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function readRepoFileLines(repoRelativePath: string): string[] {
  const filePath = fileURLToPath(new URL(`../${repoRelativePath}`, import.meta.url))
  return readFileSync(filePath, 'utf8').split('\n')
}

// Rule 1 runs from the line starting "1. " under "## Rules" up to the line starting "2. ".
function readFolderStructureRuleOne(): string {
  const lines = readRepoFileLines('.claude/specs/folder-structure.md')
  const rulesHeadingIndex = lines.findIndex((line) => line.trim() === '## Rules')
  const ruleOneIndex = lines.findIndex(
    (line, index) => index > rulesHeadingIndex && line.startsWith('1. '),
  )
  const ruleTwoIndex = lines.findIndex(
    (line, index) => index > ruleOneIndex && line.startsWith('2. '),
  )
  if (rulesHeadingIndex < 0 || ruleOneIndex < 0 || ruleTwoIndex < 0) {
    throw new Error('folder-structure.md has no "## Rules" section with rules 1. and 2.')
  }
  return lines.slice(ruleOneIndex, ruleTwoIndex).join('\n')
}

describe('docs for public/', () => {
  it('test_AC_3_claude_md_has_one_public_folder_line_naming_published_files', () => {
    const publicLines = readRepoFileLines('.claude/CLAUDE.md').filter((line) =>
      /^public\/\s/.test(line),
    )

    expect(publicLines).toHaveLength(1)
    expect(collapseWhitespace(publicLines[0] ?? '')).toBe(CLAUDE_MD_PUBLIC_LINE)
  })

  it('test_AC_3_folder_structure_rule_1_exempts_public_from_claude_md', () => {
    expect(collapseWhitespace(readFolderStructureRuleOne())).toContain(RULE_ONE_PUBLIC_EXEMPTION)
  })

  it('test_AC_3_no_folder_note_left_in_public', () => {
    expect(() => readRepoFileLines('public/Claude.md')).toThrow(/ENOENT/)
  })
})
