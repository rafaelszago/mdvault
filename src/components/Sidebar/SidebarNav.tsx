import { useUIStore } from '@/stores/uiStore'
import type { ActiveView } from '@/types'

const navItems: { view: ActiveView; label: string }[] = [
  { view: 'files', label: 'Files' },
  { view: 'dashboard', label: 'Dashboard' },
  { view: 'settings', label: 'Settings' },
]

export function SidebarNav() {
  const activeView = useUIStore((s) => s.activeView)
  const setActiveView = useUIStore((s) => s.setActiveView)
  return (
    <div className="flex border-b border-[var(--border)] pt-1">
      {navItems.map(({ view, label }) => (
        <button key={view} onClick={() => setActiveView(view)}
          className={`no-drag flex-1 py-2.5 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
            activeView === view ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}>{label}</button>
      ))}
    </div>
  )
}
