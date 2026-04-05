import { useCallback, useRef } from 'react'
import { useUIStore } from '@/stores/uiStore'
import { QuickAccess } from './QuickAccess'
import { SidebarNav } from './SidebarNav'
import { ThemeToggle } from './ThemeToggle'
import { FileTree } from '../FileTree/FileTree'

export function Sidebar({ width }: { width: number }) {
  const setSidebarWidth = useUIStore((s) => s.setSidebarWidth)
  const isDragging = useRef(false)

  const onMouseDown = useCallback(() => {
    isDragging.current = true
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return
      const newWidth = Math.max(180, Math.min(480, e.clientX))
      setSidebarWidth(newWidth)
    }
    const onMouseUp = () => {
      isDragging.current = false
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }, [setSidebarWidth])

  return (
    <div className="relative h-full flex shrink-0" style={{ width }}>
      <div className="flex-1 flex flex-col overflow-hidden bg-[var(--sidebar-bg)] border-r border-[var(--border)]">
        <SidebarNav />
        <div className="flex-1 overflow-y-auto">
          <QuickAccess />
          <FileTree />
        </div>
        <ThemeToggle />
      </div>
      <div
        className="absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-[var(--accent)] transition-colors z-10"
        onMouseDown={onMouseDown}
      />
    </div>
  )
}
