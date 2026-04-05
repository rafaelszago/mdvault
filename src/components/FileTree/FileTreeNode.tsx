import { useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useTagStore } from '@/stores/tagStore'
import type { FileEntry } from '@/types'

interface Props { entry: FileEntry; depth: number }

export function FileTreeNode({ entry, depth }: Props) {
  const [expanded, setExpanded] = useState(true)
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const openFile = useFileStore((s) => s.openFile)
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)
  const isActive = activeTabPath === entry.path
  const entryTags = (fileTags[entry.path] ?? []).map((id) => tags[id]).filter(Boolean)

  if (entry.isDirectory) {
    return (
      <div>
        <button onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center gap-1 px-2 py-1 text-sm hover:bg-[var(--border)] transition-colors"
          style={{ paddingLeft: depth * 12 + 8 }}>
          <span className="text-xs transition-transform" style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)' }}>&#9654;</span>
          <span className="truncate font-medium">{entry.name}</span>
        </button>
        {expanded && entry.children?.map((child) => <FileTreeNode key={child.path} entry={child} depth={depth + 1} />)}
      </div>
    )
  }

  return (
    <button onClick={() => openFile(entry.path)}
      className={`w-full flex items-center gap-1.5 px-2 py-1 text-sm transition-colors ${
        isActive ? 'bg-[var(--surface)] border-l-[3px] border-l-[var(--accent)]' : 'hover:bg-[var(--border)]'
      }`}
      style={{ paddingLeft: depth * 12 + (isActive ? 5 : 8) }}
      title={entry.preview}>
      <span className="truncate">{entry.name.replace(/\.md$/, '')}</span>
      {entryTags.length > 0 && (
        <span className="flex gap-0.5 shrink-0">
          {entryTags.map((tag) => <span key={tag.id} className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color }} />)}
        </span>
      )}
    </button>
  )
}
