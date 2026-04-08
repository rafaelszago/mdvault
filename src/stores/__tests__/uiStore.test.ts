import { beforeEach, describe, expect, it } from 'vitest'
import { useUIStore } from '../uiStore'

describe('uiStore', () => {
  beforeEach(() => {
    useUIStore.setState(useUIStore.getInitialState())
  })

  it('toggles sidebar visibility', () => {
    expect(useUIStore.getState().sidebarVisible).toBe(true)
    useUIStore.getState().toggleSidebar()
    expect(useUIStore.getState().sidebarVisible).toBe(false)
  })
  it('sets theme', () => {
    useUIStore.getState().setTheme('dark')
    expect(useUIStore.getState().theme).toBe('dark')
  })
  it('toggles edit mode', () => {
    expect(useUIStore.getState().editMode).toBe(false)
    useUIStore.getState().toggleEditMode()
    expect(useUIStore.getState().editMode).toBe(true)
  })
  it('sets sort', () => {
    useUIStore.getState().setSort('modified', 'desc')
    expect(useUIStore.getState().sortBy).toBe('modified')
    expect(useUIStore.getState().sortDirection).toBe('desc')
  })
  it('toggles search', () => {
    useUIStore.getState().setSearchOpen(true)
    expect(useUIStore.getState().searchOpen).toBe(true)
  })
  it('manages filter tags', () => {
    useUIStore.getState().toggleFilterTag('tag1')
    expect(useUIStore.getState().filterTags).toEqual(['tag1'])
    useUIStore.getState().toggleFilterTag('tag1')
    expect(useUIStore.getState().filterTags).toEqual([])
  })
})
