import { useUIStore } from '@/stores/uiStore'

export function ThemeToggle() {
  const theme = useUIStore((s) => s.theme)
  const setTheme = useUIStore((s) => s.setTheme)
  const cycle = () => {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
    setTheme(next)
    window.api.getSettings().then((s) => {
      window.api.saveSettings({ ...s, theme: next })
    })
  }

  return (
    <button
      type="button"
      onClick={cycle}
      className="flex items-center gap-2 w-full transition-all duration-150 font-mono text-text-secondary border-t border-border hover:text-text-primary hover:bg-surface-hover"
      style={{
        padding: '10px 14px',
        fontSize: '11px',
        letterSpacing: '0.05em',
      }}
    >
      <span className="inline-block rounded-full bg-accent" style={{ width: 6, height: 6 }} />
      <span>{theme === 'dark' ? 'Dark' : theme === 'light' ? 'Light' : 'System'}</span>
    </button>
  )
}
