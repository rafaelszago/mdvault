import { useState } from 'react'
import { AppearanceSettings } from './AppearanceSettings'
import { TagSettings } from './TagSettings'
import { VaultSettings } from './VaultSettings'

type SettingsTab = 'vaults' | 'tags' | 'appearance'

export function Settings() {
  const [tab, setTab] = useState<SettingsTab>('vaults')
  return (
    <div style={{ padding: '40px 48px', maxWidth: 720, margin: '0 auto' }}>
      <h2
        style={{
          fontSize: 28,
          fontWeight: 700,
          marginBottom: 28,
          letterSpacing: '-0.02em',
        }}
      >
        Settings
      </h2>

      <div className="flex border-b border-border" style={{ marginBottom: 32 }}>
        {(
          [
            ['vaults', 'Vaults'],
            ['tags', 'Tags'],
            ['appearance', 'Appearance'],
          ] as [SettingsTab, string][]
        ).map(([key, label]) => {
          const isActive = tab === key
          return (
            <button
              type="button"
              key={key}
              onClick={() => setTab(key)}
              className={`transition-all duration-150 font-mono font-semibold uppercase border-b-2 ${
                isActive
                  ? 'text-accent border-accent bg-accent-glow'
                  : 'text-text-secondary border-transparent bg-transparent'
              }`}
              style={{
                padding: '12px 20px',
                fontSize: 11,
                letterSpacing: '0.08em',
                marginBottom: -1,
              }}
            >
              {label}
            </button>
          )
        })}
      </div>

      {tab === 'vaults' && <VaultSettings />}
      {tab === 'tags' && <TagSettings />}
      {tab === 'appearance' && <AppearanceSettings />}
    </div>
  )
}
