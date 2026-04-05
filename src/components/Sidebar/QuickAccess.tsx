import { useFileStore } from '@/stores/fileStore'
import { useTagStore } from '@/stores/tagStore'
import { useState } from 'react'

type Section = 'favorites' | 'recentlyOpened' | 'recentlyAdded'

export function QuickAccess() {
  const [expanded, setExpanded] = useState<Record<Section, boolean>>({ favorites: true, recentlyOpened: true, recentlyAdded: false })
  const favorites = useTagStore((s) => s.favorites)
  const recentlyOpened = useFileStore((s) => s.recentlyOpened)
  const recentlyAdded = useFileStore((s) => s.recentlyAdded)
  const files = useFileStore((s) => s.files)
  const openFile = useFileStore((s) => s.openFile)

  const toggle = (section: Section) => setExpanded((s) => ({ ...s, [section]: !s[section] }))

  const renderFileList = (paths: string[] | Set<string>) => {
    const list = paths instanceof Set ? [...paths] : paths
    if (list.length === 0) {
      return <p className="px-5 py-1.5 text-[11px] text-[var(--text-secondary)]" style={{ fontStyle: 'italic' }}>None yet</p>
    }
    return list.map((p) => {
      const file = files.get(p)
      if (!file) return null
      return (
        <button
          key={p}
          onClick={() => openFile(p)}
          className="w-full text-left px-5 py-[5px] text-[13px] truncate transition-all duration-150"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text-primary)'
            e.currentTarget.style.background = 'var(--surface-hover)'
            e.currentTarget.style.paddingLeft = '22px'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-secondary)'
            e.currentTarget.style.background = 'transparent'
            e.currentTarget.style.paddingLeft = '20px'
          }}
          title={file.name}
        >
          {file.name.replace(/\.md$/, '')}
        </button>
      )
    })
  }

  const sectionLabel = (section: Section) => {
    switch (section) {
      case 'favorites': return 'Favorites'
      case 'recentlyOpened': return 'Recent'
      case 'recentlyAdded': return 'New'
    }
  }

  return (
    <div style={{ borderBottom: '1px solid var(--border)' }}>
      {(['favorites', 'recentlyOpened', 'recentlyAdded'] as Section[]).map((section) => (
        <div key={section}>
          <button
            onClick={() => toggle(section)}
            className="w-full flex items-center gap-2 transition-colors duration-150"
            style={{
              padding: '8px 12px',
              fontSize: '10px',
              fontFamily: '"JetBrains Mono", monospace',
              fontWeight: 600,
              letterSpacing: '0.1em',
              textTransform: 'uppercase' as const,
              color: 'var(--text-secondary)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)' }}
          >
            <span
              className="inline-block transition-transform duration-150"
              style={{
                transform: expanded[section] ? 'rotate(90deg)' : 'rotate(0deg)',
                fontSize: '8px',
              }}
            >
              &#9654;
            </span>
            {sectionLabel(section)}
          </button>
          {expanded[section] && (
            <div className="pb-1.5">
              {section === 'favorites' && renderFileList(favorites)}
              {section === 'recentlyOpened' && renderFileList(recentlyOpened)}
              {section === 'recentlyAdded' && renderFileList(recentlyAdded)}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
