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
    if (list.length === 0) return <p className="px-4 py-1 text-xs text-[var(--text-secondary)]">None yet</p>
    return list.map((p) => {
      const file = files.get(p)
      if (!file) return null
      return (
        <button key={p} onClick={() => openFile(p)}
          className="w-full text-left px-4 py-1 text-sm truncate hover:bg-[var(--border)] transition-colors" title={file.name}>
          {file.name}
        </button>
      )
    })
  }

  return (
    <div className="border-b border-[var(--border)]">
      {(['favorites', 'recentlyOpened', 'recentlyAdded'] as Section[]).map((section) => (
        <div key={section}>
          <button onClick={() => toggle(section)}
            className="w-full flex items-center gap-1 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
            <span className="transition-transform" style={{ transform: expanded[section] ? 'rotate(90deg)' : 'rotate(0deg)' }}>&#9654;</span>
            {section === 'recentlyOpened' ? 'Recently Opened' : section === 'recentlyAdded' ? 'Recently Added' : 'Favorites'}
          </button>
          {expanded[section] && (
            <div className="pb-1">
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
