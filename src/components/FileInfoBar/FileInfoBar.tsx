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
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '10px 24px',
      borderBottom: '1px solid var(--border)',
      background: 'var(--surface)',
      flexShrink: 0,
      gap: 16,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
        {editing ? (
          <input value={editName} onChange={(e) => setEditName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setEditing(false) }}
            className="font-display"
            style={{ fontSize: 15, fontWeight: 600, background: 'transparent', border: 'none', borderBottom: '2px solid var(--accent)', outline: 'none', color: 'var(--text-primary)' }}
            autoFocus />
        ) : (
          <h1 className="font-display"
            style={{ fontSize: 15, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', cursor: 'pointer', color: 'var(--text-primary)' }}
            onDoubleClick={startRename} title="Double-click to rename">
            {file.name.replace(/\.md$/, '')}
          </h1>
        )}
        <span style={{ width: 1, height: 18, background: 'var(--border)', flexShrink: 0 }} />
        <span style={{ fontSize: 11, fontFamily: '"JetBrains Mono", monospace', color: 'var(--text-secondary)', opacity: 0.6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{breadcrumb}</span>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
          {entryTags.map((tag) => <TagBadge key={tag.id} tag={tag} />)}
          <button onClick={() => setShowTagPicker(!showTagPicker)}
            className="transition-colors"
            style={{ fontSize: 11, fontFamily: '"JetBrains Mono", monospace', color: 'var(--text-secondary)', padding: '3px 8px', borderRadius: 4, border: '1px dashed var(--border)', background: 'none', cursor: 'pointer' }}>
            + Tag
          </button>
          {showTagPicker && activeTabPath && (
            <TagPicker filePath={activeTabPath} onClose={() => setShowTagPicker(false)} />
          )}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, fontFamily: '"JetBrains Mono", monospace' }}>
        <div style={{ position: 'relative' }}>
          <button onClick={() => setShowExportMenu(!showExportMenu)}
            className="transition-colors"
            style={{ fontSize: 11, padding: '5px 12px', borderRadius: 6, background: 'var(--bg)', color: 'var(--text-secondary)', border: '1px solid var(--border)', cursor: 'pointer' }}>
            Export
          </button>
          {showExportMenu && (
            <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: 4, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.3)', padding: '4px 0', minWidth: 140, zIndex: 50 }}>
              <button onClick={handleExportPDF} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '6px 12px', fontSize: 13, background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>Export as PDF</button>
              <button onClick={handleCopyHTML} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '6px 12px', fontSize: 13, background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>Copy as HTML</button>
            </div>
          )}
        </div>
        <button onClick={toggleEditMode}
          className="transition-colors"
          style={{
            fontSize: 11,
            padding: '5px 12px',
            borderRadius: 6,
            fontWeight: 600,
            cursor: 'pointer',
            border: editMode ? 'none' : '1px solid var(--border)',
            background: editMode ? 'var(--accent)' : 'var(--bg)',
            color: editMode ? '#fff' : 'var(--text-secondary)',
          }}>{editMode ? 'Editing' : 'Reading'}</button>
        <span style={{ width: 1, height: 18, background: 'var(--border)', margin: '0 4px' }} />
        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{words.toLocaleString()} words</span>
        <span style={{ fontSize: 11, color: 'var(--border)' }}>&middot;</span>
        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{time}</span>
        <span style={{ fontSize: 11, color: 'var(--border)' }}>&middot;</span>
        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{formatRelativeDate(file.modified)}</span>
      </div>
    </div>
  )
}
