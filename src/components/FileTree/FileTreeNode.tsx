import { useState, type DragEvent } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useTagStore } from '@/stores/tagStore'
import { ContextMenu } from './ContextMenu'
import { InlineFolderInput } from './InlineFolderInput'
import { InlineFileInput } from './InlineFileInput'
import type { FileEntry } from '@/types'

interface Props {
  entry: FileEntry
  depth: number
}

function isDescendant(parentPath: string, childPath: string): boolean {
  return childPath.startsWith(parentPath + '/')
}

export function FileTreeNode({ entry, depth }: Props) {
  const [expanded, setExpanded] = useState(true)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [creatingSubfolder, setCreatingSubfolder] = useState(false)
  const [creatingFile, setCreatingFile] = useState(false)
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const openFile = useFileStore((s) => s.openFile)
  const moveItem = useFileStore((s) => s.moveItem)
  const createFolder = useFileStore((s) => s.createFolder)
  const createFile = useFileStore((s) => s.createFile)
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)
  const toggleFavorite = useTagStore((s) => s.toggleFavorite)
  const favorites = useTagStore((s) => s.favorites)
  const isActive = activeTabPath === entry.path
  const entryTags = (fileTags[entry.path] ?? []).map((id) => tags[id]).filter(Boolean)

  const leftPad = depth * 14 + 12

  const handleDragStart = (e: DragEvent) => {
    e.dataTransfer.setData('text/plain', entry.path)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: DragEvent) => {
    if (!entry.isDirectory) return
    e.preventDefault()
    const isExternal = e.dataTransfer.types.includes('Files')
    e.dataTransfer.dropEffect = isExternal ? 'copy' : 'move'
    setDragOver(true)
  }

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOver(false)
    if (!entry.isDirectory) return

    // External file drop from Finder — check first (Finder sets 'Files' type)
    if (e.dataTransfer.types.includes('Files') && e.dataTransfer.files.length > 0) {
      for (const file of Array.from(e.dataTransfer.files)) {
        if (!file.name.endsWith('.md')) continue
        const filePath = window.api.getPathForFile(file)
        if (!filePath) continue
        try {
          await window.api.copyFileToVault(filePath, entry.path)
        } catch (err) {
          console.error('Copy from Finder failed:', err)
        }
      }
      return
    }

    // Internal drag-and-drop move
    const sourcePath = e.dataTransfer.getData('text/plain')
    if (sourcePath) {
      if (sourcePath === entry.path) return
      if (isDescendant(sourcePath, entry.path)) return
      const sourceParent = sourcePath.substring(0, sourcePath.lastIndexOf('/'))
      if (sourceParent === entry.path) return
      try {
        await moveItem(sourcePath, entry.path)
      } catch (err) {
        console.error('Move failed:', err)
      }
    }
  }

  const handleNewSubfolder = () => {
    setExpanded(true)
    setCreatingSubfolder(true)
  }

  const handleNewFile = () => {
    setExpanded(true)
    setCreatingFile(true)
  }

  if (entry.isDirectory) {
    return (
      <div
        onDragOver={handleDragOver}
        onDragLeave={(e) => {
          // Only clear highlight if leaving the folder container entirely
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(false)
        }}
        onDrop={handleDrop}
      >
        <button
          onClick={() => setExpanded(!expanded)}
          onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY }) }}
          draggable
          onDragStart={handleDragStart}
          className="w-full flex items-center gap-1.5 text-[13px] transition-all duration-150"
          style={{
            paddingLeft: leftPad,
            paddingTop: 4,
            paddingBottom: 4,
            paddingRight: 8,
            color: 'var(--text-secondary)',
            fontWeight: 600,
            background: dragOver ? 'var(--accent-glow)' : 'transparent',
            borderLeft: dragOver ? '2px solid var(--accent)' : '2px solid transparent',
          }}
          onMouseEnter={(e) => { if (!dragOver) e.currentTarget.style.background = 'var(--surface-hover)' }}
          onMouseLeave={(e) => { if (!dragOver) e.currentTarget.style.background = dragOver ? 'var(--accent-glow)' : 'transparent' }}
        >
          <span
            className="inline-block transition-transform duration-150"
            style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)', fontSize: '8px' }}
          >&#9654;</span>
          <span className="truncate">{entry.name}</span>
        </button>
        {contextMenu && (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            onClose={() => setContextMenu(null)}
            items={[
              { label: 'New File', onClick: handleNewFile },
              { label: 'New Folder', onClick: handleNewSubfolder },
              { label: 'Reveal in Finder', onClick: () => window.api.showItemInFolder(entry.path) },
              { label: 'Move to Trash', onClick: () => window.api.trashFile(entry.path), danger: true },
            ]}
          />
        )}
        {expanded && (
          <>
            {creatingFile && (
              <InlineFileInput
                parentPath={entry.path}
                depth={depth + 1}
                onDone={() => setCreatingFile(false)}
                createFile={createFile}
              />
            )}
            {creatingSubfolder && (
              <InlineFolderInput
                parentPath={entry.path}
                depth={depth + 1}
                onDone={() => setCreatingSubfolder(false)}
                createFolder={createFolder}
              />
            )}
            {entry.children?.map((child) => (
              <FileTreeNode key={child.path} entry={child} depth={depth + 1} />
            ))}
          </>
        )}
      </div>
    )
  }

  return (
    <>
      <button
        onClick={() => openFile(entry.path)}
        onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY }) }}
        draggable
        onDragStart={handleDragStart}
        className="w-full flex items-center gap-1.5 text-[13px] transition-all duration-150"
        style={{
          paddingLeft: isActive ? leftPad - 3 : leftPad,
          paddingTop: 5,
          paddingBottom: 5,
          paddingRight: 10,
          color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
          background: isActive ? 'var(--accent-glow)' : 'transparent',
          borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
          fontWeight: isActive ? 500 : 400,
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            e.currentTarget.style.background = 'var(--surface-hover)'
            e.currentTarget.style.color = 'var(--text-primary)'
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            e.currentTarget.style.background = 'transparent'
            e.currentTarget.style.color = 'var(--text-secondary)'
          }
        }}
        title={entry.preview}
      >
        <span className="truncate">{entry.name.replace(/\.md$/, '')}</span>
        {entryTags.length > 0 && (
          <span className="flex gap-1 shrink-0 ml-auto">
            {entryTags.map((tag) => (
              <span
                key={tag.id}
                className="rounded-full"
                style={{ width: 7, height: 7, backgroundColor: tag.color, boxShadow: `0 0 4px ${tag.color}40` }}
              />
            ))}
          </span>
        )}
      </button>
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          items={[
            { label: 'Open', onClick: () => openFile(entry.path) },
            { label: favorites.has(entry.path) ? 'Unfavorite' : 'Favorite', onClick: () => toggleFavorite(entry.path) },
            { label: 'Reveal in Finder', onClick: () => window.api.showItemInFolder(entry.path) },
            { label: 'Move to Trash', onClick: () => window.api.trashFile(entry.path), danger: true },
          ]}
        />
      )}
    </>
  )
}
