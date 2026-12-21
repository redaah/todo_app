import { describe, expect, it } from 'vitest'
import { escapeHtml } from './escape-html.js'

describe('escapeHtml (supports AC-4)', () => {
  it('test_AC_4_escapes_tags', () => {
    expect(escapeHtml('<b>x</b>')).toBe('&lt;b&gt;x&lt;/b&gt;')
  })

  it('test_AC_4_escapes_quotes_and_ampersand', () => {
    const escaped = escapeHtml(`Tom & "Jerry" 'x'`)

    expect(escaped).not.toMatch(/["']/)
    expect(escaped).toMatch(
      /^Tom &amp; &(quot|#34|#x22);Jerry&(quot|#34|#x22); &(#39|#x27|apos);x&(#39|#x27|apos);$/,
    )
  })

  it('test_AC_4_escapes_existing_entities_again_so_text_shows_as_typed', () => {
    expect(escapeHtml('&lt;')).toBe('&amp;lt;')
  })

  it('test_AC_4_leaves_plain_text_unchanged', () => {
    expect(escapeHtml('Call Bob')).toBe('Call Bob')
    expect(escapeHtml('')).toBe('')
  })
})
