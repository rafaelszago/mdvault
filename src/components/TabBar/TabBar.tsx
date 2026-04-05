import { useFileStore } from '@/stores/fileStore'
import { Tab } from './Tab'

export function TabBar() {
  const openTabs = useFileStore((s) => s.openTabs)
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const switchTab = useFileStore((s) => s.switchTab)
  const closeTab = useFileStore((s) => s.closeTab)
  const files = useFileStore((s) => s.files)
  if (openTabs.length === 0) return null
  return (
    <div
      className="flex items-center overflow-x-auto shrink-0"
      style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}
    >
      {openTabs.map((tab) => {
        const file = files.get(tab.path)
        return (
          <Tab
            key={tab.path}
            name={file?.name ?? tab.path.split('/').pop() ?? ''}
            isActive={tab.path === activeTabPath}
            onClick={() => switchTab(tab.path)}
            onClose={(e) => { e.stopPropagation(); closeTab(tab.path) }}
          />
        )
      })}
    </div>
  )
}
