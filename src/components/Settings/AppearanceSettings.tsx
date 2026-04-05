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
      <h3 style={{
        fontSize: 11,
        fontFamily: '"JetBrains Mono", monospace',
        fontWeight: 600,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--text-secondary)',
        marginBottom: 16,
      }}>Theme</h3>

      <div style={{ display: 'flex', gap: 12, marginBottom: 40 }}>
        {(['light', 'dark', 'system'] as const).map((t) => (
          <button
            key={t}
            onClick={() => handleThemeChange(t)}
            className="transition-all duration-200"
            style={{
              padding: '14px 28px',
              fontSize: 13,
              fontWeight: 600,
              borderRadius: 10,
              border: `2px solid ${theme === t ? 'var(--accent)' : 'var(--border)'}`,
              background: theme === t ? 'var(--accent)' : 'var(--surface)',
              color: theme === t ? '#fff' : 'var(--text-secondary)',
              cursor: 'pointer',
              boxShadow: theme === t ? '0 4px 14px var(--accent-glow)' : 'none',
            }}
            onMouseEnter={(e) => {
              if (theme !== t) {
                e.currentTarget.style.borderColor = 'var(--accent)'
                e.currentTarget.style.color = 'var(--text-primary)'
                e.currentTarget.style.transform = 'translateY(-1px)'
              }
            }}
            onMouseLeave={(e) => {
              if (theme !== t) {
                e.currentTarget.style.borderColor = 'var(--border)'
                e.currentTarget.style.color = 'var(--text-secondary)'
                e.currentTarget.style.transform = 'translateY(0)'
              }
            }}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <h3 style={{
        fontSize: 11,
        fontFamily: '"JetBrains Mono", monospace',
        fontWeight: 600,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--text-secondary)',
        marginBottom: 16,
      }}>Keyboard Shortcuts</h3>

      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        overflow: 'hidden',
      }}>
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
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 16px',
              borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none',
            }}
          >
            <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{action}</span>
            <kbd style={{
              padding: '3px 10px',
              fontSize: 11,
              fontFamily: '"JetBrains Mono", monospace',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: 6,
            }}>{key}</kbd>
          </div>
        ))}
      </div>
    </div>
  )
}
