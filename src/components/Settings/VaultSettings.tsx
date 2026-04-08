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
    await window.api.saveSettings({
      ...settings,
      vaultPaths: settings.vaultPaths.filter((p) => p !== path),
    })
  }

  return (
    <div>
      <h3
        className="text-[11px] font-mono font-semibold uppercase text-text-secondary"
        style={{ letterSpacing: '0.1em', marginBottom: 16 }}
      >
        Vault Folders
      </h3>

      <div className="flex flex-col gap-2" style={{ marginBottom: 20 }}>
        {vaultPaths.map((path) => (
          <div
            key={path}
            className="flex items-center justify-between bg-surface border border-border rounded-lg"
            style={{ padding: '10px 14px' }}
          >
            <span className="text-[13px] font-mono text-text-primary truncate flex-1">{path}</span>
            <button
              type="button"
              onClick={() => handleRemove(path)}
              className="transition-opacity duration-150 text-[11px] font-mono text-red-500 bg-transparent border-none cursor-pointer hover:opacity-70"
              style={{ marginLeft: 12 }}
            >
              remove
            </button>
          </div>
        ))}
        {vaultPaths.length === 0 && (
          <p className="text-[13px] text-text-secondary italic">No vault folders configured yet.</p>
        )}
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="transition-all duration-150 text-[13px] font-semibold text-white bg-accent rounded-lg border-none cursor-pointer hover:-translate-y-px"
        style={{ padding: '10px 20px' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = '0 4px 14px var(--accent-glow)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        Add Vault Folder
      </button>
    </div>
  )
}
