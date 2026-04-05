import { useMemo } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useUIStore } from '@/stores/uiStore'
import { useTagStore } from '@/stores/tagStore'
import { FileTreeNode } from './FileTreeNode'
import type { FileEntry, SortField, SortDirection } from '@/types'

function sortEntries(entries: FileEntry[], sortBy: SortField, sortDirection: SortDirection): FileEntry[] {
  return [...entries].sort((a, b) => {
    if (a.isDirectory && !b.isDirectory) return -1
    if (!a.isDirectory && b.isDirectory) return 1
    let cmp = 0
    switch (sortBy) {
      case 'name': cmp = a.name.localeCompare(b.name); break
      case 'modified': cmp = a.modified - b.modified; break
      case 'created': cmp = a.created - b.created; break
      case 'size': cmp = a.size - b.size; break
    }
    return sortDirection === 'asc' ? cmp : -cmp
  }).map((e) => e.isDirectory && e.children ? { ...e, children: sortEntries(e.children, sortBy, sortDirection) } : e)
}

function filterTree(entries: FileEntry[], filterTags: string[], filterFolder: string | null, fileTags: Record<string, string[]>): FileEntry[] {
  return entries.map((entry) => {
    if (entry.isDirectory) {
      const filtered = filterTree(entry.children ?? [], filterTags, filterFolder, fileTags)
      if (filtered.length === 0) return null
      return { ...entry, children: filtered }
    }
    if (filterFolder && !entry.path.startsWith(filterFolder)) return null
    if (filterTags.length > 0) {
      const tags = fileTags[entry.path] ?? []
      if (!filterTags.some((t) => tags.includes(t))) return null
    }
    return entry
  }).filter(Boolean) as FileEntry[]
}

export function FileTree() {
  const fileTree = useFileStore((s) => s.fileTree)
  const vaultPaths = useFileStore((s) => s.vaultPaths)
  const sortBy = useUIStore((s) => s.sortBy)
  const sortDirection = useUIStore((s) => s.sortDirection)
  const filterTags = useUIStore((s) => s.filterTags)
  const filterFolder = useUIStore((s) => s.filterFolder)
  const fileTags = useTagStore((s) => s.fileTags)
  const setSort = useUIStore((s) => s.setSort)

  const processedTree = useMemo(() => {
    let tree = fileTree
    if (filterTags.length > 0 || filterFolder) tree = filterTree(tree, filterTags, filterFolder, fileTags)
    return sortEntries(tree, sortBy, sortDirection)
  }, [fileTree, sortBy, sortDirection, filterTags, filterFolder, fileTags])

  if (vaultPaths.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-[var(--text-secondary)] mb-3">No vault folders added yet</p>
        <button onClick={async () => {
          const path = await window.api.selectFolder()
          if (path) {
            await useFileStore.getState().addVault(path)
            const settings = await window.api.getSettings()
            await window.api.saveSettings({ ...settings, vaultPaths: [...settings.vaultPaths, path] })
          }
        }} className="px-3 py-1.5 text-sm bg-[var(--accent)] text-white rounded-md hover:opacity-90 transition-opacity">
          Add Vault Folder
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-1 px-3 py-1.5 border-b border-[var(--border)]">
        <select value={sortBy} onChange={(e) => setSort(e.target.value as SortField, sortDirection)}
          className="text-xs bg-transparent text-[var(--text-secondary)] outline-none cursor-pointer">
          <option value="name">Name</option>
          <option value="modified">Modified</option>
          <option value="created">Created</option>
          <option value="size">Size</option>
        </select>
        <button onClick={() => setSort(sortBy, sortDirection === 'asc' ? 'desc' : 'asc')}
          className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
          {sortDirection === 'asc' ? '\u2191' : '\u2193'}
        </button>
      </div>
      <div className="py-1">
        {processedTree.map((root) => <FileTreeNode key={root.path} entry={root} depth={0} />)}
      </div>
    </div>
  )
}
