import { useState } from 'react'
import { VaultSettings } from './VaultSettings'
import { TagSettings } from './TagSettings'
import { AppearanceSettings } from './AppearanceSettings'

type SettingsTab = 'vaults' | 'tags' | 'appearance'

export function Settings() {
  const [tab, setTab] = useState<SettingsTab>('vaults')
  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h2 className="font-display text-3xl font-bold mb-8">Settings</h2>
      <div className="flex gap-4 mb-8 border-b border-[var(--border)]">
        {([['vaults', 'Vaults'], ['tags', 'Tags'], ['appearance', 'Appearance']] as [SettingsTab, string][]).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
              tab === key ? 'border-b-[var(--accent)] text-[var(--accent)]' : 'border-b-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}>{label}</button>
        ))}
      </div>
      {tab === 'vaults' && <VaultSettings />}
      {tab === 'tags' && <TagSettings />}
      {tab === 'appearance' && <AppearanceSettings />}
    </div>
  )
}
