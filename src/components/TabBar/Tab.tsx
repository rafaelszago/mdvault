interface Props {
  name: string; isActive: boolean; onClick: () => void; onClose: (e: React.MouseEvent) => void
}

export function Tab({ name, isActive, onClick, onClose }: Props) {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-2 transition-all duration-150 shrink-0"
      style={{
        padding: '8px 14px',
        fontSize: '12px',
        fontFamily: '"JetBrains Mono", monospace',
        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
        background: isActive ? 'var(--bg)' : 'transparent',
        borderBottom: isActive ? '2px solid var(--accent)' : '2px solid transparent',
        fontWeight: isActive ? 600 : 400,
      }}
      onMouseEnter={(e) => {
        if (!isActive) e.currentTarget.style.color = 'var(--text-primary)'
      }}
      onMouseLeave={(e) => {
        if (!isActive) e.currentTarget.style.color = 'var(--text-secondary)'
      }}
    >
      <span className="truncate max-w-[140px]">{name.replace(/\.md$/, '')}</span>
      <span
        onClick={onClose}
        className="flex items-center justify-center rounded transition-all duration-100"
        style={{
          width: 16,
          height: 16,
          fontSize: '12px',
          opacity: 0,
          lineHeight: 1,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = '1'
          e.currentTarget.style.background = 'var(--border)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = '0'
          e.currentTarget.style.background = 'transparent'
        }}
        ref={(el) => {
          if (el) {
            const parent = el.parentElement
            parent?.addEventListener('mouseenter', () => { el.style.opacity = '0.5' })
            parent?.addEventListener('mouseleave', () => { el.style.opacity = '0' })
          }
        }}
      >
        &times;
      </span>
    </button>
  )
}
