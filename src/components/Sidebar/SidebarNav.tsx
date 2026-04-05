import { useUIStore } from '@/stores/uiStore'
import type { ActiveView } from '@/types'

const navItems: { view: ActiveView; label: string; icon: string }[] = [
  { view: 'files', label: 'Files', icon: '&#9776;' },
  { view: 'dashboard', label: 'Stats', icon: '&#9632;' },
  { view: 'settings', label: 'Settings', icon: '&#9881;' },
]

export function SidebarNav() {
  const activeView = useUIStore((s) => s.activeView)
  const setActiveView = useUIStore((s) => s.setActiveView)
  return (
    <div className="flex shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
      {navItems.map(({ view, label }) => (
        <button
          key={view}
          onClick={() => setActiveView(view)}
          className="no-drag flex-1 transition-all duration-150"
          style={{
            padding: '10px 0',
            fontSize: '10px',
            fontFamily: '"JetBrains Mono", monospace',
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase' as const,
            color: activeView === view ? 'var(--accent)' : 'var(--text-secondary)',
            borderBottom: activeView === view ? '2px solid var(--accent)' : '2px solid transparent',
            background: activeView === view ? 'var(--accent-glow)' : 'transparent',
          }}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
