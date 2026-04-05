export function TitleBar() {
  return (
    <div className="drag-region h-11 flex items-center justify-center shrink-0 border-b border-[var(--border)]" style={{ paddingLeft: 78 }}>
      <span className="font-display text-sm font-semibold tracking-wide text-[var(--text-secondary)]">
        Markdown Vault
      </span>
    </div>
  )
}
