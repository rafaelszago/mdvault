import { useUIStore } from '@/stores/uiStore'

export function AppearanceSettings() {
  const theme = useUIStore((s) => s.theme)
  const setTheme = useUIStore((s) => s.setTheme)

  const handleThemeChange = (t: 'light' | 'dark' | 'system') => {
    setTheme(t)
    window.api.getSettings().then((s) => {
      window.api.saveSettings({ ...s, theme: t })
    })
  }

  return (
    <div>
      <h3
        className="text-[11px] font-mono font-semibold uppercase text-text-secondary"
        style={{ letterSpacing: '0.1em', marginBottom: 16 }}
      >
        Theme
      </h3>

      <div className="flex gap-3" style={{ marginBottom: 40 }}>
        {(['light', 'dark', 'system'] as const).map((t) => {
          const isActive = theme === t
          return (
            <button
              type="button"
              key={t}
              onClick={() => handleThemeChange(t)}
              className={`transition-all duration-200 text-[13px] font-semibold rounded-[10px] border-2 cursor-pointer ${
                isActive
                  ? 'border-accent bg-accent text-white'
                  : 'border-border bg-surface text-text-secondary hover:border-accent hover:text-text-primary hover:-translate-y-px'
              }`}
              style={{
                padding: '14px 28px',
                boxShadow: isActive ? '0 4px 14px var(--accent-glow)' : 'none',
              }}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          )
        })}
      </div>

      <h3
        className="text-[11px] font-mono font-semibold uppercase text-text-secondary"
        style={{ letterSpacing: '0.1em', marginBottom: 16 }}
      >
        Keyboard Shortcuts
      </h3>

      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        {[
          ['Cmd+K', 'Global search'],
          ['Cmd+N', 'Quick capture'],
          ['Cmd+E', 'Toggle edit/read'],
          ['Cmd+B', 'Toggle sidebar'],
          ['Cmd+,', 'Settings'],
          ['Cmd+W', 'Close tab'],
          ['Cmd+Opt+\u2192', 'Next tab'],
          ['Cmd+Opt+\u2190', 'Previous tab'],
        ].map(([key, action], i, arr) => (
          <div
            key={key}
            className={`flex justify-between items-center ${i < arr.length - 1 ? 'border-b border-border' : ''}`}
            style={{ padding: '12px 16px' }}
          >
            <span className="text-[13px] text-text-primary">{action}</span>
            <kbd
              className="text-[11px] font-mono font-medium text-text-secondary bg-bg border border-border rounded-md"
              style={{ padding: '3px 10px' }}
            >
              {key}
            </kbd>
          </div>
        ))}
      </div>
    </div>
  )
}
