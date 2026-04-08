import { useState } from 'react'
import { useFileTags } from '@/hooks/useTags'
import { useFileStore } from '@/stores/fileStore'
import { useUIStore } from '@/stores/uiStore'
import { formatRelativeDate, readingTime, wordCount } from '@/utils/format'
import { renderMarkdown } from '@/utils/markdown'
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

  const startRename = () => {
    setEditName(file.name.replace(/\.md$/, ''))
    setEditing(true)
  }
  const commitRename = () => {
    if (editName.trim() && editName.trim() !== file.name.replace(/\.md$/, ''))
      renameFile(activeTabPath, editName.trim())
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
    <div
      className="flex items-center justify-between border-b border-border bg-surface shrink-0 gap-4"
      style={{ padding: '10px 24px' }}
    >
      <div className="flex items-center gap-4 min-w-0">
        {editing ? (
          <input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitRename()
              if (e.key === 'Escape') setEditing(false)
            }}
            className="font-display text-[15px] font-semibold bg-transparent border-none border-b-2 border-b-accent outline-none text-text-primary"
          />
        ) : (
          <h1
            className="font-display text-[15px] font-semibold whitespace-nowrap overflow-hidden text-ellipsis cursor-pointer text-text-primary"
            onDoubleClick={startRename}
            title="Double-click to rename"
          >
            {file.name.replace(/\.md$/, '')}
          </h1>
        )}
        <span className="w-px h-[18px] bg-border shrink-0" />
        <span className="text-[11px] font-mono text-text-secondary opacity-60 whitespace-nowrap overflow-hidden text-ellipsis">
          {breadcrumb}
        </span>
        <div className="relative flex items-center gap-1.5">
          {entryTags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} />
          ))}
          <button
            type="button"
            onClick={() => setShowTagPicker(!showTagPicker)}
            className="transition-colors text-[11px] font-mono text-text-secondary rounded border border-dashed border-border bg-transparent cursor-pointer"
            style={{ padding: '3px 8px' }}
          >
            + Tag
          </button>
          {showTagPicker && activeTabPath && (
            <TagPicker filePath={activeTabPath} onClose={() => setShowTagPicker(false)} />
          )}
        </div>
      </div>
      <div className="flex items-center gap-2.5 shrink-0 font-mono">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="transition-colors text-[11px] rounded-md bg-bg text-text-secondary border border-border cursor-pointer"
            style={{ padding: '5px 12px' }}
          >
            Export
          </button>
          {showExportMenu && (
            <div
              className="absolute right-0 top-full bg-surface border border-border rounded-lg z-50"
              style={{
                marginTop: 4,
                boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                padding: '4px 0',
                minWidth: 140,
              }}
            >
              <button
                type="button"
                onClick={handleExportPDF}
                className="block w-full text-left text-[13px] bg-transparent border-none text-text-primary cursor-pointer"
                style={{ padding: '6px 12px' }}
              >
                Export as PDF
              </button>
              <button
                type="button"
                onClick={handleCopyHTML}
                className="block w-full text-left text-[13px] bg-transparent border-none text-text-primary cursor-pointer"
                style={{ padding: '6px 12px' }}
              >
                Copy as HTML
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={toggleEditMode}
          className={`transition-colors text-[11px] rounded-md font-semibold cursor-pointer ${
            editMode
              ? 'border-none bg-accent text-white'
              : 'border border-border bg-bg text-text-secondary'
          }`}
          style={{ padding: '5px 12px' }}
        >
          {editMode ? 'Editing' : 'Reading'}
        </button>
        <span className="w-px h-[18px] bg-border mx-1" />
        <span className="text-[11px] text-text-secondary">{words.toLocaleString()} words</span>
        <span className="text-[11px] text-border">&middot;</span>
        <span className="text-[11px] text-text-secondary">{time}</span>
        <span className="text-[11px] text-border">&middot;</span>
        <span className="text-[11px] text-text-secondary">{formatRelativeDate(file.modified)}</span>
      </div>
    </div>
  )
}
