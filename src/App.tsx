import { useEffect } from 'react'
import { MainLayout } from './components/Layout/MainLayout'
import { SearchModal } from './components/SearchModal/SearchModal'
import { QuickCapture } from './components/QuickCapture/QuickCapture'
import { useFileStore } from './stores/fileStore'
import { useTagStore } from './stores/tagStore'
import { useUIStore } from './stores/uiStore'
import { useKeyboard } from './hooks/useKeyboard'
import { useSearchIndexer } from './hooks/useSearch'

export default function App() {
  const theme = useUIStore((s) => s.theme)

  // Prevent Electron's default file-drop navigation behavior.
  // Without this, dropping a file from Finder navigates the entire window.
  useEffect(() => {
    const prevent = (e: Event) => e.preventDefault()
    document.addEventListener('dragover', prevent)
    document.addEventListener('drop', prevent)
    return () => {
      document.removeEventListener('dragover', prevent)
      document.removeEventListener('drop', prevent)
    }
  }, [])

  useEffect(() => {
    async function hydrate() {
      if (!window.api) return
      const settings = await window.api.getSettings()
      const tagData = await window.api.getTags()
      const favorites = await window.api.getFavorites()
      const recentlyOpened = await window.api.getRecentlyOpened()

      useUIStore.getState().setTheme(settings.theme)
      useUIStore.getState().setSidebarWidth(settings.sidebarWidth)
      useTagStore.getState().hydrate(tagData, favorites)

      const treeResults = await Promise.all(
        settings.vaultPaths.map((p) => window.api.scanVault(p)),
      )
      useFileStore.getState().hydrateFromScan(settings.vaultPaths, treeResults, recentlyOpened)

      for (const vaultPath of settings.vaultPaths) {
        window.api.watchVault(vaultPath)
      }

      window.api.onFileEvent((event) => {
        useFileStore.getState().handleFileEvent(event as any)
      })
    }
    hydrate()
  }, [])

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.toggle('dark', prefersDark)
    } else {
      root.classList.toggle('dark', theme === 'dark')
    }
  }, [theme])

  useKeyboard()
  useSearchIndexer()

  const isQuickCapture = window.location.hash === '#/quick-capture'
  if (isQuickCapture) return <QuickCapture />

  return (
    <>
      <SearchModal />
      <MainLayout />
    </>
  )
}
