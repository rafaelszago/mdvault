import { create } from 'zustand'
import type { ActiveView, SortDirection, SortField } from '@/types'

interface UIState {
  sidebarVisible: boolean
  sidebarWidth: number
  theme: 'light' | 'dark' | 'system'
  activeView: ActiveView
  editMode: boolean
  searchOpen: boolean
  sortBy: SortField
  sortDirection: SortDirection
  filterTags: string[]
  filterFolder: string | null

  toggleSidebar: () => void
  setSidebarWidth: (width: number) => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  setActiveView: (view: ActiveView) => void
  toggleEditMode: () => void
  setSearchOpen: (open: boolean) => void
  setSort: (field: SortField, direction: SortDirection) => void
  toggleFilterTag: (tagId: string) => void
  setFilterFolder: (folder: string | null) => void
  clearFilters: () => void
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarVisible: true,
  sidebarWidth: 240,
  theme: 'system',
  activeView: 'files',
  editMode: false,
  searchOpen: false,
  sortBy: 'name',
  sortDirection: 'asc',
  filterTags: [],
  filterFolder: null,

  toggleSidebar: () => set((s) => ({ sidebarVisible: !s.sidebarVisible })),
  setSidebarWidth: (width) => set({ sidebarWidth: width }),
  setTheme: (theme) => set({ theme }),
  setActiveView: (view) => set({ activeView: view }),
  toggleEditMode: () => set((s) => ({ editMode: !s.editMode })),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setSort: (field, direction) => set({ sortBy: field, sortDirection: direction }),
  toggleFilterTag: (tagId) =>
    set((s) => ({
      filterTags: s.filterTags.includes(tagId)
        ? s.filterTags.filter((t) => t !== tagId)
        : [...s.filterTags, tagId],
    })),
  setFilterFolder: (folder) => set({ filterFolder: folder }),
  clearFilters: () => set({ filterTags: [], filterFolder: null }),
}))
