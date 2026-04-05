interface Props {
  name: string; isActive: boolean; onClick: () => void; onClose: (e: React.MouseEvent) => void
}

export function Tab({ name, isActive, onClick, onClose }: Props) {
  return (
    <button onClick={onClick}
      className={`group flex items-center gap-2 px-3 py-1.5 text-sm border-b-2 transition-colors ${
        isActive ? 'border-b-[var(--accent)] text-[var(--text-primary)]' : 'border-b-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
      }`}>
      <span className="truncate max-w-[160px]">{name.replace(/\.md$/, '')}</span>
      <span onClick={onClose}
        className="w-4 h-4 flex items-center justify-center rounded text-xs opacity-0 group-hover:opacity-100 hover:bg-[var(--border)] transition-opacity">&times;</span>
    </button>
  )
}
