import { describe, expect, it } from 'vitest'
import { SearchIndex } from '../search'

describe('SearchIndex', () => {
  it('finds files by name', () => {
    const index = new SearchIndex()
    index.addEntries([
      { path: '/a/readme.md', name: 'readme.md', content: '' },
      { path: '/a/notes.md', name: 'notes.md', content: '' },
    ])
    const results = index.search('readme')
    expect(results.length).toBe(1)
    expect(results[0].path).toBe('/a/readme.md')
  })
  it('finds files by content', () => {
    const index = new SearchIndex()
    index.addEntries([
      {
        path: '/a/file.md',
        name: 'file.md',
        content: 'The quick brown fox jumps over the lazy dog',
      },
    ])
    const results = index.search('brown fox')
    expect(results.length).toBe(1)
  })
  it('returns empty for no match', () => {
    const index = new SearchIndex()
    index.addEntries([{ path: '/a/file.md', name: 'file.md', content: 'hello world' }])
    const results = index.search('zzzzzzz')
    expect(results.length).toBe(0)
  })
  it('updates an entry', () => {
    const index = new SearchIndex()
    index.addEntries([{ path: '/a/file.md', name: 'file.md', content: 'old content' }])
    index.updateEntry({ path: '/a/file.md', name: 'file.md', content: 'new special content' })
    const results = index.search('special')
    expect(results.length).toBe(1)
  })
  it('removes an entry', () => {
    const index = new SearchIndex()
    index.addEntries([{ path: '/a/file.md', name: 'file.md', content: 'hello' }])
    index.removeEntry('/a/file.md')
    const results = index.search('hello')
    expect(results.length).toBe(0)
  })
})
