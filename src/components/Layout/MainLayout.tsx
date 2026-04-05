import { useUIStore } from '@/stores/uiStore'
import { TitleBar } from './TitleBar'
import { Sidebar } from '../Sidebar/Sidebar'
import { ContentArea } from '../ContentArea/ContentArea'
import { ErrorBoundary } from '../ErrorBoundary'

export function MainLayout() {
  const sidebarVisible = useUIStore((s) => s.sidebarVisible)
  const sidebarWidth = useUIStore((s) => s.sidebarWidth)

  return (
    <div className="h-screen flex flex-col bg-[var(--bg)]">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        {sidebarVisible && <ErrorBoundary><Sidebar width={sidebarWidth} /></ErrorBoundary>}
        <ErrorBoundary><ContentArea /></ErrorBoundary>
      </div>
    </div>
  )
}
