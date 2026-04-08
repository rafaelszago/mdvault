import { type DragEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useTagStore } from '@/stores/tagStore'
import { useUIStore } from '@/stores/uiStore'
import type { FileEntry, SortDirection, SortField } from '@/types'
import { FileTreeNode } from './FileTreeNode'
import { InlineFileInput } from './InlineFileInput'
import { InlineFolderInput } from './InlineFolderInput'

function sortEntries(
  entries: FileEntry[],
  sortBy: SortField,
  sortDirection: SortDirection,
): FileEntry[] {
  return [...entries]
    .sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1
      if (!a.isDirectory && b.isDirectory) return 1
      let cmp = 0
      switch (sortBy) {
        case 'name':
          cmp = a.name.localeCompare(b.name)
          break
        case 'modified':
          cmp = a.modified - b.modified
          break
        case 'created':
          cmp = a.created - b.created
          break
        case 'size':
          cmp = a.size - b.size
          break
      }
      return sortDirection === 'asc' ? cmp : -cmp
    })
    .map((e) =>
      e.isDirectory && e.children
        ? { ...e, children: sortEntries(e.children, sortBy, sortDirection) }
        : e,
    )
}

function filterTree(
  entries: FileEntry[],
  filterTags: string[],
  filterFolder: string | null,
  fileTags: Record<string, string[]>,
): FileEntry[] {
  return entries
    .map((entry) => {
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
    })
    .filter(Boolean) as FileEntry[]
}

function CreateDropdown({
  onNewFile,
  onNewFolder,
  onClose,
}: {
  onNewFile: () => void
  onNewFolder: () => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const items = [
    { label: 'New File', onClick: onNewFile },
    { label: 'New Folder', onClick: onNewFolder },
  ]

  return (
    <div
      ref={ref}
      className="absolute z-50 py-1.5 bg-sidebar-bg border border-border rounded-lg"
      style={{
        right: 0,
        top: '100%',
        marginTop: 4,
        minWidth: 140,
        boxShadow: '0 8px 30px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.3)',
      }}
    >
      {items.map((item) => (
        <button
          type="button"
          key={item.label}
          onClick={item.onClick}
          className="w-full text-left transition-colors duration-100 text-[13px] text-text-primary rounded hover:bg-surface-hover"
          style={{ padding: '7px 14px' }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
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
  const moveItem = useFileStore((s) => s.moveItem)
  const createFolder = useFileStore((s) => s.createFolder)
  const createFile = useFileStore((s) => s.createFile)
  const [creatingRootFolder, setCreatingRootFolder] = useState(false)
  const [creatingRootFile, setCreatingRootFile] = useState(false)
  const [showCreateDropdown, setShowCreateDropdown] = useState(false)
  const [rootDragOver, setRootDragOver] = useState(false)

  const processedTree = useMemo(() => {
    let tree = fileTree
    if (filterTags.length > 0 || filterFolder)
      tree = filterTree(tree, filterTags, filterFolder, fileTags)
    return sortEntries(tree, sortBy, sortDirection)
  }, [fileTree, sortBy, sortDirection, filterTags, filterFolder, fileTags])

  // Find the vault root for an item being dropped onto the root area
  const findVaultRoot = (itemPath: string): string | null => {
    return vaultPaths.find((vp) => itemPath.startsWith(vp)) ?? null
  }

  const handleRootDragOver = (e: DragEvent) => {
    e.preventDefault()
    const isExternal = e.dataTransfer.types.includes('Files')
    e.dataTransfer.dropEffect = isExternal ? 'copy' : 'move'
    setRootDragOver(true)
  }

  const handleRootDragLeave = () => {
    setRootDragOver(false)
  }

  const handleRootDrop = async (e: DragEvent) => {
    e.preventDefault()
    setRootDragOver(false)

    // External file drop from Finder — check first (Finder sets 'Files' type)
    if (e.dataTransfer.types.includes('Files') && e.dataTransfer.files.length > 0) {
      const targetVault = vaultPaths[0]
      if (!targetVault) return
      for (const file of Array.from(e.dataTransfer.files)) {
        if (!file.name.endsWith('.md')) continue
        const filePath = window.api.getPathForFile(file)
        if (!filePath) continue
        try {
          await window.api.copyFileToVault(filePath, targetVault)
        } catch (err) {
          console.error('Copy from Finder failed:', err)
        }
      }
      return
    }

    // Internal drag-and-drop move to vault root
    const sourcePath = e.dataTransfer.getData('text/plain')
    if (sourcePath) {
      const vaultRoot = findVaultRoot(sourcePath)
      if (!vaultRoot) return
      const sourceParent = sourcePath.substring(0, sourcePath.lastIndexOf('/'))
      if (sourceParent === vaultRoot) return
      try {
        await moveItem(sourcePath, vaultRoot)
      } catch (err) {
        console.error('Move to root failed:', err)
      }
    }
  }

  if (vaultPaths.length === 0) {
    return (
      <div className="text-center" style={{ padding: '24px 16px' }}>
        <p className="text-[13px] text-text-secondary leading-normal" style={{ marginBottom: 14 }}>
          Add a folder to start browsing your markdown files.
        </p>
        <button
          type="button"
          onClick={async () => {
            const path = await window.api.selectFolder()
            if (path) {
              await useFileStore.getState().addVault(path)
              const settings = await window.api.getSettings()
              await window.api.saveSettings({
                ...settings,
                vaultPaths: [...settings.vaultPaths, path],
              })
            }
          }}
          className="transition-all duration-150 text-xs font-semibold text-white bg-accent border-none cursor-pointer rounded-md hover:-translate-y-px"
          style={{ padding: '8px 16px' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 12px var(--accent-glow)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = 'none'
          }}
        >
          Add Vault Folder
        </button>
      </div>
    )
  }

  return (
    <div>
      <div
        className="relative flex items-center gap-1.5 border-b border-border"
        style={{ padding: '6px 12px' }}
      >
        <select
          value={sortBy}
          onChange={(e) => setSort(e.target.value as SortField, sortDirection)}
          className="font-mono font-semibold uppercase text-text-secondary bg-transparent border-none outline-none cursor-pointer"
          style={{
            fontSize: 10,
            letterSpacing: '0.05em',
          }}
        >
          <option value="name">Name</option>
          <option value="modified">Modified</option>
          <option value="created">Created</option>
          <option value="size">Size</option>
        </select>
        <button
          type="button"
          onClick={() => setSort(sortBy, sortDirection === 'asc' ? 'desc' : 'asc')}
          className="text-[11px] text-text-secondary leading-none"
        >
          {sortDirection === 'asc' ? '\u2191' : '\u2193'}
        </button>
        <div className="ml-auto">
          <button
            type="button"
            onClick={() => setShowCreateDropdown(!showCreateDropdown)}
            title="New..."
            className="transition-colors duration-100 text-[15px] text-text-secondary hover:text-text-primary leading-none"
            style={{ padding: '0 2px' }}
          >
            +
          </button>
        </div>
        {showCreateDropdown && (
          <CreateDropdown
            onNewFile={() => {
              setCreatingRootFile(true)
              setShowCreateDropdown(false)
            }}
            onNewFolder={() => {
              setCreatingRootFolder(true)
              setShowCreateDropdown(false)
            }}
            onClose={() => setShowCreateDropdown(false)}
          />
        )}
      </div>
      <div
        className={`py-1 transition-colors duration-150 ${rootDragOver ? 'bg-accent-glow' : 'bg-transparent'}`}
        style={{ minHeight: 40 }}
        onDragOver={handleRootDragOver}
        onDragLeave={handleRootDragLeave}
        onDrop={handleRootDrop}
      >
        {processedTree.map((root) => (
          <div key={root.path}>
            {creatingRootFile && (
              <InlineFileInput
                parentPath={root.path}
                depth={1}
                onDone={() => setCreatingRootFile(false)}
                createFile={createFile}
              />
            )}
            {creatingRootFolder && (
              <InlineFolderInput
                parentPath={root.path}
                depth={1}
                onDone={() => setCreatingRootFolder(false)}
                createFolder={createFolder}
              />
            )}
            {root.children?.map((child) => (
              <FileTreeNode key={child.path} entry={child} depth={1} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
