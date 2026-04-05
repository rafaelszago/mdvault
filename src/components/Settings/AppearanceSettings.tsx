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
      <h3 className="font-display text-xl font-semibold mb-4">Theme</h3>
      <div className="flex gap-3 mb-10">
        {(['light', 'dark', 'system'] as const).map((t) => (
          <button key={t} onClick={() => handleThemeChange(t)}
            className={`px-6 py-3 text-sm font-medium rounded-lg border-2 transition-all ${
              theme === t
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]'
            }`}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
        ))}
      </div>
      <h3 className="font-display text-xl font-semibold mb-4">Keyboard Shortcuts</h3>
      <div className="space-y-0 text-sm">
        {[['Cmd+K', 'Global search'], ['Cmd+N', 'Quick capture'], ['Cmd+E', 'Toggle edit/read'],
          ['Cmd+B', 'Toggle sidebar'], ['Cmd+,', 'Settings'], ['Cmd+W', 'Close tab'],
          ['Cmd+Opt+Right', 'Next tab'], ['Cmd+Opt+Left', 'Previous tab']].map(([key, action]) => (
          <div key={key} className="flex justify-between py-3 border-b border-[var(--border)]">
            <span className="text-[var(--text-primary)]">{action}</span>
            <kbd className="font-mono text-xs bg-[var(--surface)] border border-[var(--border)] px-2.5 py-1 rounded-md">{key}</kbd>
          </div>
        ))}
      </div>
    </div>
  )
}
