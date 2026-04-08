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
    <div className="flex shrink-0 border-b border-border">
      {navItems.map(({ view, label }) => {
        const isActive = activeView === view
        return (
          <button
            type="button"
            key={view}
            onClick={() => setActiveView(view)}
            className={`no-drag flex-1 transition-all duration-150 font-mono font-semibold uppercase border-b-2 ${
              isActive
                ? 'text-accent border-accent bg-accent-glow'
                : 'text-text-secondary border-transparent bg-transparent'
            }`}
            style={{
              padding: '10px 0',
              fontSize: '10px',
              letterSpacing: '0.12em',
            }}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
