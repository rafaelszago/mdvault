import { useFileStore } from '@/stores/fileStore'

export function VaultSettings() {
  const vaultPaths = useFileStore((s) => s.vaultPaths)
  const addVault = useFileStore((s) => s.addVault)
  const removeVault = useFileStore((s) => s.removeVault)

  const handleAdd = async () => {
    const path = await window.api.selectFolder()
    if (path && !vaultPaths.includes(path)) {
      await addVault(path)
      const settings = await window.api.getSettings()
      await window.api.saveSettings({ ...settings, vaultPaths: [...settings.vaultPaths, path] })
    }
  }

  const handleRemove = async (path: string) => {
    removeVault(path)
    const settings = await window.api.getSettings()
    await window.api.saveSettings({ ...settings, vaultPaths: settings.vaultPaths.filter((p) => p !== path) })
  }

  return (
    <div>
      <h3 className="font-display text-lg font-semibold mb-4">Vault Folders</h3>
      <div className="space-y-2 mb-4">
        {vaultPaths.map((path) => (
          <div key={path} className="flex items-center justify-between p-2 bg-[var(--sidebar-bg)] rounded-md">
            <span className="text-sm truncate flex-1">{path}</span>
            <button onClick={() => handleRemove(path)} className="text-xs text-red-500 hover:opacity-70 ml-2">Remove</button>
          </div>
        ))}
        {vaultPaths.length === 0 && <p className="text-sm text-[var(--text-secondary)]">No vault folders added</p>}
      </div>
      <button onClick={handleAdd} className="px-3 py-1.5 text-sm bg-[var(--accent)] text-white rounded-md hover:opacity-90">Add Vault Folder</button>
    </div>
  )
}
