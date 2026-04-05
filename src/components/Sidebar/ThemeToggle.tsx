import { useUIStore } from '@/stores/uiStore'

export function ThemeToggle() {
  const theme = useUIStore((s) => s.theme)
  const setTheme = useUIStore((s) => s.setTheme)
  const cycle = () => {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
    setTheme(next)
    window.api.getSettings().then((s) => { window.api.saveSettings({ ...s, theme: next }) })
  }
  const icon = theme === 'dark' ? '\u{1F319}' : theme === 'light' ? '\u2600\uFE0F' : '\u{1F4BB}'
  const label = theme === 'dark' ? 'Dark' : theme === 'light' ? 'Light' : 'System'
  return (
    <button onClick={cycle}
      className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-t border-[var(--border)] transition-colors">
      <span>{icon}</span><span>{label}</span>
    </button>
  )
}
