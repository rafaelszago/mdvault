import { useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useUIStore } from '@/stores/uiStore'
import { formatFileSize } from '@/utils/format'
import { TabBar } from '../TabBar/TabBar'
import { FileInfoBar } from '../FileInfoBar/FileInfoBar'
import { MarkdownViewer } from '../MarkdownViewer/MarkdownViewer'
import { Editor } from '../Editor/Editor'
import { Dashboard } from '../Dashboard/Dashboard'
import { Settings } from '../Settings/Settings'

export function ContentArea() {
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const files = useFileStore((s) => s.files)
  const fileContents = useFileStore((s) => s.fileContents)
  const vaultPaths = useFileStore((s) => s.vaultPaths)
  const editMode = useUIStore((s) => s.editMode)
  const activeView = useUIStore((s) => s.activeView)
  const content = activeTabPath ? fileContents.get(activeTabPath) ?? '' : ''
  const [dragOver, setDragOver] = useState(false)

  const file = activeTabPath ? files.get(activeTabPath) : null
  const isLargeFile = file && file.size > 1024 * 1024

  if (activeView === 'dashboard') {
    return (
      <div className="flex-1 overflow-y-auto" style={{ background: 'var(--bg)' }}>
        <Dashboard />
      </div>
    )
  }

  if (activeView === 'settings') {
    return (
      <div className="flex-1 overflow-y-auto" style={{ background: 'var(--bg)' }}>
        <Settings />
      </div>
    )
  }

  return (
    <div
      className="flex-1 flex flex-col overflow-hidden relative"
      style={{ background: 'var(--bg)' }}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={async (e) => {
        e.preventDefault()
        setDragOver(false)
        if (vaultPaths.length === 0) return
        const droppedFiles = Array.from(e.dataTransfer.files)
        for (const droppedFile of droppedFiles) {
          if (droppedFile.name.endsWith('.md')) await window.api.copyFileToVault((droppedFile as any).path, vaultPaths[0])
        }
      }}
    >
      <TabBar />
      <FileInfoBar />
      {activeTabPath ? (
        <div className="flex-1 overflow-y-auto">
          {isLargeFile && editMode ? (
            <div className="flex items-center justify-center p-12">
              <div className="text-center" style={{ maxWidth: 340 }}>
                <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>&#9888;</div>
                <p className="text-sm mb-1" style={{ color: 'var(--text-primary)' }}>Large file ({formatFileSize(file.size)})</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Switch to reading mode for better performance.</p>
              </div>
            </div>
          ) : editMode ? <Editor content={content} filePath={activeTabPath} /> : <MarkdownViewer content={content} />}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center" style={{ maxWidth: 400 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 18,
                background: 'var(--accent-glow)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32,
                margin: '0 auto 40px',
              }}
            >
              &#128218;
            </div>
            <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)', marginBottom: 16 }}>
              Welcome to Markdown Vault
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 40 }}>
              Your personal knowledge base for markdown files.<br />
              Add a vault folder to start organizing your documents.
            </p>
            <div className="flex gap-4 justify-center items-center">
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
                  padding: '10px 20px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#fff',
                  background: 'var(--accent)',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 14px var(--accent-glow)' }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
              >
                Add Vault Folder
              </button>
              <span
                className="flex items-center gap-1.5"
                style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: '"JetBrains Mono", monospace' }}
              >
                or press <kbd style={{
                  padding: '2px 6px',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 4,
                  fontSize: 11,
                }}>&#8984;K</kbd> to search
              </span>
            </div>
          </div>
        </div>
      )}
      {dragOver && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center"
          style={{
            background: 'var(--accent-glow)',
            border: '2px dashed var(--accent)',
            borderRadius: 12,
            backdropFilter: 'blur(4px)',
          }}
        >
          <div className="text-center">
            <div style={{ fontSize: 48, marginBottom: 12 }}>&#128196;</div>
            <p className="text-lg font-semibold" style={{ color: 'var(--accent)' }}>Drop .md files here</p>
          </div>
        </div>
      )}
    </div>
  )
}
