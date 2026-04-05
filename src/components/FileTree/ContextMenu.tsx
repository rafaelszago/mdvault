import { useEffect, useRef } from 'react'

interface MenuItem { label: string; onClick: () => void; danger?: boolean }
interface Props { x: number; y: number; items: MenuItem[]; onClose: () => void }

export function ContextMenu({ x, y, items, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose() }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  return (
    <div ref={ref} className="fixed z-50 bg-[var(--surface)] border border-[var(--border)] rounded-lg shadow-lg py-1 min-w-[160px]"
      style={{ left: x, top: y }}>
      {items.map((item) => (
        <button key={item.label} onClick={() => { item.onClick(); onClose() }}
          className={`w-full text-left px-3 py-1.5 text-sm transition-colors ${
            item.danger ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' : 'hover:bg-[var(--sidebar-bg)]'
          }`}>{item.label}</button>
      ))}
    </div>
  )
}
