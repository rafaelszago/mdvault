import { useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useTagStore } from '@/stores/tagStore'
import { ContextMenu } from './ContextMenu'
import type { FileEntry } from '@/types'

interface Props { entry: FileEntry; depth: number }

export function FileTreeNode({ entry, depth }: Props) {
  const [expanded, setExpanded] = useState(true)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const openFile = useFileStore((s) => s.openFile)
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)
  const toggleFavorite = useTagStore((s) => s.toggleFavorite)
  const favorites = useTagStore((s) => s.favorites)
  const isActive = activeTabPath === entry.path
  const entryTags = (fileTags[entry.path] ?? []).map((id) => tags[id]).filter(Boolean)

  const leftPad = depth * 14 + 12

  if (entry.isDirectory) {
    return (
      <div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center gap-1.5 text-[13px] transition-all duration-150"
          style={{
            paddingLeft: leftPad,
            paddingTop: 4,
            paddingBottom: 4,
            paddingRight: 8,
            color: 'var(--text-secondary)',
            fontWeight: 600,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surface-hover)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
        >
          <span
            className="inline-block transition-transform duration-150"
            style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)', fontSize: '8px' }}
          >&#9654;</span>
          <span className="truncate">{entry.name}</span>
        </button>
        {expanded && entry.children?.map((child) => <FileTreeNode key={child.path} entry={child} depth={depth + 1} />)}
      </div>
    )
  }

  return (
    <>
      <button
        onClick={() => openFile(entry.path)}
        onContextMenu={(e) => { e.preventDefault(); setContextMenu({ x: e.clientX, y: e.clientY }) }}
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
