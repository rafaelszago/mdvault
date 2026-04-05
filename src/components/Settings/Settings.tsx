import { useState } from 'react'
import { VaultSettings } from './VaultSettings'
import { TagSettings } from './TagSettings'
import { AppearanceSettings } from './AppearanceSettings'

type SettingsTab = 'vaults' | 'tags' | 'appearance'

export function Settings() {
  const [tab, setTab] = useState<SettingsTab>('vaults')
  return (
    <div style={{ padding: '40px 48px', maxWidth: 720, margin: '0 auto' }}>
      <h2 style={{
        fontSize: 28,
        fontWeight: 700,
        marginBottom: 28,
        letterSpacing: '-0.02em',
      }}>Settings</h2>

      <div style={{
        display: 'flex',
        gap: 0,
        marginBottom: 32,
        borderBottom: '1px solid var(--border)',
      }}>
        {([['vaults', 'Vaults'], ['tags', 'Tags'], ['appearance', 'Appearance']] as [SettingsTab, string][]).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className="transition-all duration-150"
            style={{
              padding: '12px 20px',
              fontSize: 11,
              fontFamily: '"JetBrains Mono", monospace',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: tab === key ? 'var(--accent)' : 'var(--text-secondary)',
              borderBottom: tab === key ? '2px solid var(--accent)' : '2px solid transparent',
              background: tab === key ? 'var(--accent-glow)' : 'transparent',
              marginBottom: -1,
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'vaults' && <VaultSettings />}
      {tab === 'tags' && <TagSettings />}
      {tab === 'appearance' && <AppearanceSettings />}
    </div>
  )
}
