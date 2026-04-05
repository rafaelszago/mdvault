import { useFileStore } from '@/stores/fileStore'

export function ContentArea() {
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
      {!activeTabPath && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="font-display text-2xl text-[var(--text-secondary)] mb-2">Welcome to Markdown Vault</h2>
            <p className="text-sm text-[var(--text-secondary)]">Open a file from the sidebar or add a vault folder to get started</p>
          </div>
        </div>
      )}
    </div>
  )
}
