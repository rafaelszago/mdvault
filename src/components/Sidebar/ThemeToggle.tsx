import { useUIStore } from '@/stores/uiStore'

export function ThemeToggle() {
  const theme = useUIStore((s) => s.theme)
  const setTheme = useUIStore((s) => s.setTheme)
  const cycle = () => {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
    setTheme(next)
    window.api.getSettings().then((s) => { window.api.saveSettings({ ...s, theme: next }) })
  }

  return (
    <button
      onClick={cycle}
      className="flex items-center gap-2 w-full transition-all duration-150"
      style={{
        padding: '10px 14px',
        fontSize: '11px',
        fontFamily: '"JetBrains Mono", monospace',
        color: 'var(--text-secondary)',
        borderTop: '1px solid var(--border)',
        letterSpacing: '0.05em',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = 'var(--text-primary)'
        e.currentTarget.style.background = 'var(--surface-hover)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = 'var(--text-secondary)'
        e.currentTarget.style.background = 'transparent'
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
      <span>{theme === 'dark' ? 'Dark' : theme === 'light' ? 'Light' : 'System'}</span>
    </button>
  )
}
