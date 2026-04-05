import { useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useUIStore } from '@/stores/uiStore'
import { wordCount, readingTime, formatRelativeDate } from '@/utils/format'
import { useFileTags } from '@/hooks/useTags'
import { TagBadge } from '../TagManager/TagBadge'
import { TagPicker } from '../TagManager/TagPicker'

export function FileInfoBar() {
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const files = useFileStore((s) => s.files)
  const fileContents = useFileStore((s) => s.fileContents)
  const renameFile = useFileStore((s) => s.renameFile)
  const editMode = useUIStore((s) => s.editMode)
  const toggleEditMode = useUIStore((s) => s.toggleEditMode)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [showTagPicker, setShowTagPicker] = useState(false)
  const entryTags = useFileTags(activeTabPath ?? '')

  if (!activeTabPath) return null
  const file = files.get(activeTabPath)
  if (!file) return null

  const content = fileContents.get(activeTabPath) ?? ''
  const words = wordCount(content)
  const time = readingTime(words)
  const parts = activeTabPath.split('/')
  const breadcrumb = parts.slice(-3, -1).join(' / ')

  const startRename = () => { setEditName(file.name.replace(/\.md$/, '')); setEditing(true) }
  const commitRename = () => {
    if (editName.trim() && editName.trim() !== file.name.replace(/\.md$/, '')) renameFile(activeTabPath, editName.trim())
    setEditing(false)
  }

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        {editing ? (
          <input value={editName} onChange={(e) => setEditName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setEditing(false) }}
            className="font-display text-lg font-semibold bg-transparent border-b border-[var(--accent)] outline-none" autoFocus />
        ) : (
          <h1 className="font-display text-lg font-semibold truncate cursor-pointer hover:text-[var(--accent)] transition-colors"
            onDoubleClick={startRename} title="Double-click to rename">
            {file.name.replace(/\.md$/, '')}
          </h1>
        )}
        <span className="text-xs text-[var(--text-secondary)] truncate">{breadcrumb}</span>
        <div className="relative flex items-center gap-1">
          {entryTags.map((tag) => <TagBadge key={tag.id} tag={tag} />)}
          <button onClick={() => setShowTagPicker(!showTagPicker)}
            className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors px-1.5 py-0.5 rounded border border-dashed border-[var(--border)] hover:border-[var(--accent)]">
            + Tag
          </button>
          {showTagPicker && activeTabPath && (
            <TagPicker filePath={activeTabPath} onClose={() => setShowTagPicker(false)} />
          )}
        </div>
      </div>
      <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] shrink-0">
        <button onClick={toggleEditMode}
          className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
            editMode ? 'bg-[var(--accent)] text-white' : 'bg-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}>{editMode ? 'Editing' : 'Reading'}</button>
        <span>{words.toLocaleString()} words</span>
        <span>{time}</span>
        <span>{formatRelativeDate(file.modified)}</span>
      </div>
    </div>
  )
}
