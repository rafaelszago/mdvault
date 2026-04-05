export interface FileEntry {
  path: string
  name: string
  size: number
  created: number      // timestamp ms
  modified: number     // timestamp ms
  preview: string      // first 200 chars
  isDirectory: boolean
  children?: FileEntry[]
}

export interface TabInfo {
  path: string
  scrollPosition: number
}

export interface Tag {
  id: string
  name: string
  color: string
}

export interface TagStoreData {
  tags: Record<string, Tag>
  fileTags: Record<string, string[]>
}

export interface Settings {
  vaultPaths: string[]
  theme: 'light' | 'dark' | 'system'
  sidebarWidth: number
  defaultCaptureVault: string | null
}

export interface FileEvent {
  type: 'added' | 'changed' | 'removed'
  path: string
  entry?: FileEntry
}

export type SortField = 'name' | 'modified' | 'created' | 'size'
export type SortDirection = 'asc' | 'desc'
export type ActiveView = 'files' | 'dashboard' | 'settings'

export interface SearchResult {
  path: string
  name: string
  matchedLine: string
  lineNumber: number
  tags: string[]
  score: number
}
