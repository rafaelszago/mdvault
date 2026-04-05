import { useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useUIStore } from '@/stores/uiStore'
import { wordCount, readingTime, formatRelativeDate } from '@/utils/format'
import { renderMarkdown } from '@/utils/markdown'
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
  const [showExportMenu, setShowExportMenu] = useState(false)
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

  const handleExportPDF = async () => {
    if (!activeTabPath) return
    const html = `<html><head>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Source+Sans+3:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
    <style>body{font-family:'Source Sans 3',sans-serif;padding:2rem;max-width:780px;margin:0 auto}h1,h2,h3{font-family:'Playfair Display',serif}code{font-family:'JetBrains Mono',monospace;background:#f5f5f5;padding:.15em .4em;border-radius:4px}pre{background:#f5f5f5;padding:1rem;border-radius:8px;overflow-x:auto}pre code{background:none;padding:0}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:.5em .75em}blockquote{border-left:3px solid #C4654A;padding-left:1em;color:#666}</style>
  </head><body>${renderMarkdown(content)}</body></html>`
    const defaultName = file.name.replace(/\.md$/, '.pdf')
    const outputPath = await window.api.selectSavePath(defaultName)
    if (outputPath) await window.api.exportPDF(html, outputPath)
    setShowExportMenu(false)
  }

  const handleCopyHTML = async () => {
    await window.api.writeClipboardHTML(renderMarkdown(content))
    setShowExportMenu(false)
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
        <div className="relative">
          <button onClick={() => setShowExportMenu(!showExportMenu)}
            className="px-2 py-0.5 rounded text-xs bg-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
            Export
          </button>
          {showExportMenu && (
            <div className="absolute right-0 top-full mt-1 bg-[var(--surface)] border border-[var(--border)] rounded-lg shadow-lg py-1 min-w-[140px] z-50">
              <button onClick={handleExportPDF} className="w-full text-left px-3 py-1.5 text-sm hover:bg-[var(--sidebar-bg)]">Export as PDF</button>
              <button onClick={handleCopyHTML} className="w-full text-left px-3 py-1.5 text-sm hover:bg-[var(--sidebar-bg)]">Copy as HTML</button>
            </div>
          )}
        </div>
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
