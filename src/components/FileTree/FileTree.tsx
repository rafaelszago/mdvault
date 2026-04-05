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
      <div style={{ padding: '24px 16px', textAlign: 'center' }}>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 14, lineHeight: 1.5 }}>
          Add a folder to start browsing your markdown files.
        </p>
        <button
          onClick={async () => {
            const path = await window.api.selectFolder()
            if (path) {
              await useFileStore.getState().addVault(path)
              const settings = await window.api.getSettings()
              await window.api.saveSettings({ ...settings, vaultPaths: [...settings.vaultPaths, path] })
            }
          }}
          className="transition-all duration-150"
          style={{
            padding: '8px 16px',
            fontSize: 12,
            fontWeight: 600,
            color: '#fff',
            background: 'var(--accent)',
            borderRadius: 7,
            border: 'none',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 12px var(--accent-glow)' }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
        >
          Add Vault Folder
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-1.5" style={{ padding: '6px 12px', borderBottom: '1px solid var(--border)' }}>
        <select
          value={sortBy}
          onChange={(e) => setSort(e.target.value as SortField, sortDirection)}
          style={{
            fontSize: 10,
            fontFamily: '"JetBrains Mono", monospace',
            fontWeight: 600,
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            color: 'var(--text-secondary)',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          <option value="name">Name</option>
          <option value="modified">Modified</option>
          <option value="created">Created</option>
          <option value="size">Size</option>
        </select>
        <button
          onClick={() => setSort(sortBy, sortDirection === 'asc' ? 'desc' : 'asc')}
          style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1 }}
        >
          {sortDirection === 'asc' ? '\u2191' : '\u2193'}
        </button>
      </div>
      <div className="py-1">
        {processedTree.map((root) => <FileTreeNode key={root.path} entry={root} depth={0} />)}
      </div>
    </div>
  )
}
