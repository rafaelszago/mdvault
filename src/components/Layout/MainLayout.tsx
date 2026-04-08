import { useUIStore } from '@/stores/uiStore'
import { ContentArea } from '../ContentArea/ContentArea'
import { ErrorBoundary } from '../ErrorBoundary'
import { Sidebar } from '../Sidebar/Sidebar'
import { TitleBar } from './TitleBar'

export function MainLayout() {
  const sidebarVisible = useUIStore((s) => s.sidebarVisible)
  const sidebarWidth = useUIStore((s) => s.sidebarWidth)

  return (
    <div className="h-screen flex flex-col bg-bg">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        {sidebarVisible && (
          <ErrorBoundary>
            <Sidebar width={sidebarWidth} />
          </ErrorBoundary>
        )}
        <ErrorBoundary>
          <ContentArea />
        </ErrorBoundary>
      </div>
    </div>
  )
}
