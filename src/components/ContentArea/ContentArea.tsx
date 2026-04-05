import { useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useUIStore } from '@/stores/uiStore'
import { TabBar } from '../TabBar/TabBar'
import { FileInfoBar } from '../FileInfoBar/FileInfoBar'
import { MarkdownViewer } from '../MarkdownViewer/MarkdownViewer'
import { Editor } from '../Editor/Editor'

export function ContentArea() {
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const fileContents = useFileStore((s) => s.fileContents)
  const vaultPaths = useFileStore((s) => s.vaultPaths)
  const editMode = useUIStore((s) => s.editMode)
  const content = activeTabPath ? fileContents.get(activeTabPath) ?? '' : ''
  const [dragOver, setDragOver] = useState(false)

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)] relative"
      onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
      onDragLeave={() => setDragOver(false)}
      onDrop={async (e) => {
        e.preventDefault()
        setDragOver(false)
        if (vaultPaths.length === 0) return
        const files = Array.from(e.dataTransfer.files)
        for (const file of files) {
          if (file.name.endsWith('.md')) await window.api.copyFileToVault(file.path, vaultPaths[0])
        }
      }}>
      <TabBar />
      <FileInfoBar />
      {activeTabPath ? (
        <div className="flex-1 overflow-y-auto">
          {editMode ? <Editor content={content} filePath={activeTabPath} /> : <MarkdownViewer content={content} />}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="font-display text-2xl text-[var(--text-secondary)] mb-2">Welcome to Markdown Vault</h2>
            <p className="text-sm text-[var(--text-secondary)]">Open a file from the sidebar or add a vault folder to get started</p>
          </div>
        </div>
      )}
      {dragOver && (
        <div className="absolute inset-0 z-40 bg-[var(--accent)]/10 border-2 border-dashed border-[var(--accent)] rounded-lg flex items-center justify-center">
          <p className="text-lg font-medium text-[var(--accent)]">Drop .md files here</p>
        </div>
      )}
    </div>
  )
}
