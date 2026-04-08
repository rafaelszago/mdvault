import { useEffect, useRef } from 'react'

interface MenuItem {
  label: string
  onClick: () => void
  danger?: boolean
}
interface Props {
  x: number
  y: number
  items: MenuItem[]
  onClose: () => void
}

export function ContextMenu({ x, y, items, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  return (
    <div
      ref={ref}
      className="fixed z-50 py-1.5 bg-surface border border-border rounded-[10px]"
      style={{
        left: x,
        top: y,
        minWidth: 180,
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      {items.map((item) => (
        <button
          type="button"
          key={item.label}
          onClick={() => {
            item.onClick()
            onClose()
          }}
          className={`w-full text-left transition-colors duration-100 text-[13px] ${
            item.danger
              ? 'text-red-500 hover:bg-red-500/10'
              : 'text-text-primary hover:bg-surface-hover'
          }`}
          style={{ padding: '7px 14px' }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
