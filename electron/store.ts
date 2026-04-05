import Store from 'electron-store'
import type { Settings, TagStoreData } from '../src/types/index.js'

interface StoreSchema {
  settings: Settings
  tags: TagStoreData
  favorites: string[]
  recentlyOpened: string[]
}

const store = new Store<StoreSchema>({
  defaults: {
    settings: {
      vaultPaths: [],
      theme: 'system',
      sidebarWidth: 240,
      defaultCaptureVault: null,
    },
    tags: {
      tags: {},
      fileTags: {},
    },
    favorites: [],
    recentlyOpened: [],
  },
})

export function getSettings(): Settings {
  return store.get('settings')
}

export function saveSettings(settings: Settings): void {
  store.set('settings', settings)
}

export function getTags(): TagStoreData {
  return store.get('tags')
}

export function saveTags(tags: TagStoreData): void {
  store.set('tags', tags)
}

export function getFavorites(): string[] {
  return store.get('favorites')
}

export function saveFavorites(paths: string[]): void {
  store.set('favorites', paths)
}

export function getRecentlyOpened(): string[] {
  return store.get('recentlyOpened')
}

export function saveRecentlyOpened(paths: string[]): void {
  store.set('recentlyOpened', paths)
}

export default store
