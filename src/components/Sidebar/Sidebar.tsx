export function Sidebar({ width }: { width: number }) {
  return (
    <div className="h-full bg-[var(--sidebar-bg)] border-r border-[var(--border)] flex flex-col shrink-0" style={{ width }}>
      <div className="p-4 text-sm text-[var(--text-secondary)]">Sidebar placeholder</div>
    </div>
  )
}
