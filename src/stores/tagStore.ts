import { v4 as uuid } from 'uuid'
import { create } from 'zustand'
import type { Tag, TagStoreData } from '@/types'

interface TagState {
  tags: Record<string, Tag>
  fileTags: Record<string, string[]>
  favorites: Set<string>

  createTag: (name: string, color: string) => void
  deleteTag: (id: string) => void
  renameTag: (id: string, name: string) => void
  recolorTag: (id: string, color: string) => void
  tagFile: (path: string, tagId: string) => void
  untagFile: (path: string, tagId: string) => void
  bulkTag: (paths: string[], tagId: string) => void
  toggleFavorite: (path: string) => void
  hydrate: (data: TagStoreData, favorites: string[]) => void
}

function persistTags(state: TagState): void {
  window.api?.saveTags({ tags: state.tags, fileTags: state.fileTags })
}

function persistFavorites(state: TagState): void {
  window.api?.saveFavorites([...state.favorites])
}

export const useTagStore = create<TagState>()((set, get) => ({
  tags: {},
  fileTags: {},
  favorites: new Set<string>(),

  createTag: (name, color) => {
    const id = uuid()
    set((s) => ({ tags: { ...s.tags, [id]: { id, name, color } } }))
    persistTags(get())
  },

  deleteTag: (id) => {
    set((s) => {
      const { [id]: _, ...remainingTags } = s.tags
      const fileTags = { ...s.fileTags }
      for (const path of Object.keys(fileTags)) {
        fileTags[path] = fileTags[path].filter((t) => t !== id)
      }
      return { tags: remainingTags, fileTags }
    })
    persistTags(get())
  },

  renameTag: (id, name) => {
    set((s) => ({ tags: { ...s.tags, [id]: { ...s.tags[id], name } } }))
    persistTags(get())
  },

  recolorTag: (id, color) => {
    set((s) => ({ tags: { ...s.tags, [id]: { ...s.tags[id], color } } }))
    persistTags(get())
  },

  tagFile: (path, tagId) => {
    set((s) => {
      const current = s.fileTags[path] ?? []
      if (current.includes(tagId)) return s
      return { fileTags: { ...s.fileTags, [path]: [...current, tagId] } }
    })
    persistTags(get())
  },

  untagFile: (path, tagId) => {
    set((s) => ({
      fileTags: { ...s.fileTags, [path]: (s.fileTags[path] ?? []).filter((t) => t !== tagId) },
    }))
    persistTags(get())
  },

  bulkTag: (paths, tagId) => {
    set((s) => {
      const fileTags = { ...s.fileTags }
      for (const path of paths) {
        const current = fileTags[path] ?? []
        if (!current.includes(tagId)) fileTags[path] = [...current, tagId]
      }
      return { fileTags }
    })
    persistTags(get())
  },

  toggleFavorite: (path) => {
    set((s) => {
      const next = new Set(s.favorites)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return { favorites: next }
    })
    persistFavorites(get())
  },

  hydrate: (data, favorites) => {
    set({ tags: data.tags, fileTags: data.fileTags, favorites: new Set(favorites) })
  },
}))
