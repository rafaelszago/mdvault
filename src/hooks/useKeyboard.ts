import { useEffect } from 'react'
import { useUIStore } from '@/stores/uiStore'
import { useFileStore } from '@/stores/fileStore'

export function useKeyboard() {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const meta = e.metaKey || e.ctrlKey

      if (meta && e.key === 'k') {
        e.preventDefault()
        useUIStore.getState().setSearchOpen(true)
      }
      if (meta && e.key === 'b') {
        e.preventDefault()
        useUIStore.getState().toggleSidebar()
      }
      if (meta && e.key === 'e') {
        e.preventDefault()
        useUIStore.getState().toggleEditMode()
      }
      if (meta && e.key === 'n') {
        e.preventDefault()
        window.api.openQuickCapture()
      }
      if (meta && e.key === ',') {
        e.preventDefault()
        useUIStore.getState().setActiveView('settings')
      }
      if (meta && e.key === 'w') {
        e.preventDefault()
        const { activeTabPath, closeTab } = useFileStore.getState()
        if (activeTabPath) closeTab(activeTabPath)
      }
      if (meta && e.altKey && e.key === 'ArrowRight') {
        e.preventDefault()
        const { openTabs, activeTabPath, switchTab } = useFileStore.getState()
        const idx = openTabs.findIndex((t) => t.path === activeTabPath)
        if (idx < openTabs.length - 1) switchTab(openTabs[idx + 1].path)
      }
      if (meta && e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault()
        const { openTabs, activeTabPath, switchTab } = useFileStore.getState()
        const idx = openTabs.findIndex((t) => t.path === activeTabPath)
        if (idx > 0) switchTab(openTabs[idx - 1].path)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
