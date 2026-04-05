import { useState } from 'react'
import { VaultSettings } from './VaultSettings'
import { TagSettings } from './TagSettings'
import { AppearanceSettings } from './AppearanceSettings'

type SettingsTab = 'vaults' | 'tags' | 'appearance'

export function Settings() {
  const [tab, setTab] = useState<SettingsTab>('vaults')
  return (
    <div className="p-4 max-w-xl mx-auto">
      <h2 className="font-display text-2xl font-bold mb-6">Settings</h2>
      <div className="flex gap-1 mb-6 border-b border-[var(--border)]">
        {([['vaults', 'Vaults'], ['tags', 'Tags'], ['appearance', 'Appearance']] as [SettingsTab, string][]).map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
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
