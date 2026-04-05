import { useUIStore } from '@/stores/uiStore'

export function AppearanceSettings() {
  const theme = useUIStore((s) => s.theme)
  const setTheme = useUIStore((s) => s.setTheme)

  const handleThemeChange = (t: 'light' | 'dark' | 'system') => {
    setTheme(t)
    window.api.getSettings().then((s) => { window.api.saveSettings({ ...s, theme: t }) })
  }

  return (
    <div>
      <h3 className="font-display text-lg font-semibold mb-4">Appearance</h3>
      <div className="space-y-2">
        {(['light', 'dark', 'system'] as const).map((t) => (
          <button key={t} onClick={() => handleThemeChange(t)}
            className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
              theme === t ? 'bg-[var(--accent)] text-white' : 'bg-[var(--sidebar-bg)] hover:opacity-80'
            }`}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
      </div>
      <h3 className="font-display text-lg font-semibold mt-8 mb-4">Keyboard Shortcuts</h3>
      <div className="space-y-1 text-sm">
        {[['Cmd+K', 'Global search'], ['Cmd+N', 'Quick capture'], ['Cmd+E', 'Toggle edit/read'],
          ['Cmd+B', 'Toggle sidebar'], ['Cmd+,', 'Settings'], ['Cmd+W', 'Close tab'],
          ['Cmd+Opt+Right', 'Next tab'], ['Cmd+Opt+Left', 'Previous tab']].map(([key, action]) => (
          <div key={key} className="flex justify-between py-1.5 border-b border-[var(--border)]">
            <span className="text-[var(--text-secondary)]">{action}</span>
            <kbd className="font-mono text-xs bg-[var(--sidebar-bg)] px-2 py-0.5 rounded">{key}</kbd>
          </div>
        ))}
      </div>
    </div>
  )
}
