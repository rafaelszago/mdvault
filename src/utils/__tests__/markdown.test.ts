import { describe, expect, it } from 'vitest'
import { renderMarkdown } from '../markdown'

describe('renderMarkdown', () => {
  it('renders headings', () => {
    const html = renderMarkdown('# Hello')
    expect(html).toContain('<h1>')
    expect(html).toContain('Hello')
  })
  it('renders code blocks with highlight', () => {
    const html = renderMarkdown('```js\nconst x = 1\n```')
    expect(html).toContain('<code')
    expect(html).toContain('const')
  })
  it('renders tables', () => {
    const html = renderMarkdown('| A | B |\n|---|---|\n| 1 | 2 |')
    expect(html).toContain('<table>')
  })
  it('handles empty input', () => {
    expect(renderMarkdown('')).toBe('')
  })
})
