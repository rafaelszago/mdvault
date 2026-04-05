export function TitleBar() {
  return (
    <div
      className="drag-region h-12 flex items-center justify-center shrink-0"
      style={{
        paddingLeft: 78,
        background: 'var(--sidebar-bg)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <span
        className="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--text-secondary)]"
        style={{ opacity: 0.6 }}
      >
        Markdown Vault
      </span>
    </div>
  )
}
