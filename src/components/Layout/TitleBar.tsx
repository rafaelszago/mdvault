export function TitleBar() {
  return (
    <div
      className="drag-region h-12 flex items-center justify-center shrink-0 bg-sidebar-bg border-b border-border"
      style={{ paddingLeft: 78 }}
    >
      <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-text-secondary opacity-60">
        MDVault
      </span>
    </div>
  )
}
