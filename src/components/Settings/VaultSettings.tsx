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
      <h3 style={{
        fontSize: 11,
        fontFamily: '"JetBrains Mono", monospace',
        fontWeight: 600,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--text-secondary)',
        marginBottom: 16,
      }}>Vault Folders</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
        {vaultPaths.map((path) => (
          <div
            key={path}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 8,
            }}
          >
            <span style={{
              fontSize: 13,
              fontFamily: '"JetBrains Mono", monospace',
              color: 'var(--text-primary)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flex: 1,
            }}>{path}</span>
            <button
              onClick={() => handleRemove(path)}
              className="transition-colors duration-150"
              style={{
                fontSize: 11,
                fontFamily: '"JetBrains Mono", monospace',
                color: '#EF4444',
                marginLeft: 12,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.7' }}
              onMouseLeave={(e) => { e.currentTarget.style.opacity = '1' }}
            >
              remove
            </button>
          </div>
        ))}
        {vaultPaths.length === 0 && (
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            No vault folders configured yet.
          </p>
        )}
      </div>

      <button
        onClick={handleAdd}
        className="transition-all duration-150"
        style={{
          padding: '10px 20px',
          fontSize: 13,
          fontWeight: 600,
          color: '#fff',
          background: 'var(--accent)',
          borderRadius: 8,
          border: 'none',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 14px var(--accent-glow)' }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
      >
        Add Vault Folder
      </button>
    </div>
  )
}
