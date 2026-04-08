import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useTagStore } from '../tagStore'

vi.stubGlobal('window', { api: { saveTags: vi.fn(), saveFavorites: vi.fn() } })

describe('tagStore', () => {
  beforeEach(() => {
    useTagStore.setState(useTagStore.getInitialState())
  })

  it('creates a tag', () => {
    useTagStore.getState().createTag('research', '#C4654A')
    const tagValues = Object.values(useTagStore.getState().tags)
    expect(tagValues.length).toBe(1)
    expect(tagValues[0].name).toBe('research')
  })
  it('deletes a tag and removes from fileTags', () => {
    useTagStore.getState().createTag('test', '#000')
    const tagId = Object.keys(useTagStore.getState().tags)[0]
    useTagStore.getState().tagFile('/file.md', tagId)
    useTagStore.getState().deleteTag(tagId)
    expect(useTagStore.getState().tags[tagId]).toBeUndefined()
    expect(useTagStore.getState().fileTags['/file.md'] ?? []).toEqual([])
  })
  it('tags and untags a file', () => {
    useTagStore.getState().createTag('test', '#000')
    const tagId = Object.keys(useTagStore.getState().tags)[0]
    useTagStore.getState().tagFile('/file.md', tagId)
    expect(useTagStore.getState().fileTags['/file.md']).toEqual([tagId])
    useTagStore.getState().untagFile('/file.md', tagId)
    expect(useTagStore.getState().fileTags['/file.md']).toEqual([])
  })
  it('bulk tags', () => {
    useTagStore.getState().createTag('bulk', '#000')
    const tagId = Object.keys(useTagStore.getState().tags)[0]
    useTagStore.getState().bulkTag(['/a.md', '/b.md'], tagId)
    expect(useTagStore.getState().fileTags['/a.md']).toEqual([tagId])
    expect(useTagStore.getState().fileTags['/b.md']).toEqual([tagId])
  })
  it('toggles favorites', () => {
    useTagStore.getState().toggleFavorite('/file.md')
    expect(useTagStore.getState().favorites.has('/file.md')).toBe(true)
    useTagStore.getState().toggleFavorite('/file.md')
    expect(useTagStore.getState().favorites.has('/file.md')).toBe(false)
  })
  it('renames and recolors', () => {
    useTagStore.getState().createTag('old', '#000')
    const tagId = Object.keys(useTagStore.getState().tags)[0]
    useTagStore.getState().renameTag(tagId, 'new')
    expect(useTagStore.getState().tags[tagId].name).toBe('new')
    useTagStore.getState().recolorTag(tagId, '#FFF')
    expect(useTagStore.getState().tags[tagId].color).toBe('#FFF')
  })
})
