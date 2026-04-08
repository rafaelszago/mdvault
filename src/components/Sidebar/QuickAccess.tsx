import { useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useTagStore } from '@/stores/tagStore'

type Section = 'favorites' | 'recentlyOpened'

export function QuickAccess() {
  const [expanded, setExpanded] = useState<Record<Section, boolean>>({
    favorites: false,
    recentlyOpened: false,
  })
  const favorites = useTagStore((s) => s.favorites)
  const recentlyOpened = useFileStore((s) => s.recentlyOpened)
  const files = useFileStore((s) => s.files)
  const openFile = useFileStore((s) => s.openFile)

  const toggle = (section: Section) => setExpanded((s) => ({ ...s, [section]: !s[section] }))

  const renderFileList = (paths: string[] | Set<string>) => {
    const list = paths instanceof Set ? [...paths] : paths
    if (list.length === 0) {
      return <p className="px-5 py-1.5 text-[11px] text-text-secondary italic">None yet</p>
    }
    return list.map((p) => {
      const file = files.get(p)
      if (!file) return null
      return (
        <button
          type="button"
          key={p}
          onClick={() => openFile(p)}
          className="w-full text-left pr-5 pl-5 py-[5px] text-[13px] truncate transition-all duration-150 text-text-secondary hover:text-text-primary hover:bg-surface-hover hover:pl-[22px]"
          title={file.name}
        >
          {file.name.replace(/\.md$/, '')}
        </button>
      )
    })
  }

  const sectionLabel = (section: Section) => {
    switch (section) {
      case 'favorites':
        return 'Favorites'
      case 'recentlyOpened':
        return 'Recent'
    }
  }

  return (
    <div className="border-b border-border">
      {(['favorites', 'recentlyOpened'] as Section[]).map((section) => (
        <div key={section}>
          <button
            type="button"
            onClick={() => toggle(section)}
            className="w-full flex items-center gap-2 transition-colors duration-150 font-mono font-semibold uppercase text-text-secondary hover:text-text-primary"
            style={{
              padding: '8px 12px',
              fontSize: '10px',
              letterSpacing: '0.1em',
            }}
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
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
