import type { Tag } from '@/types'

interface Props { tag: Tag; small?: boolean; onRemove?: () => void }

export function TagBadge({ tag, small, onRemove }: Props) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-medium ${small ? 'text-[10px] px-1.5 py-0' : 'text-xs px-2 py-0.5'}`}
      style={{ backgroundColor: tag.color + '20', color: tag.color }}>
      {tag.name}
      {onRemove && <button onClick={onRemove} className="hover:opacity-70">&times;</button>}
    </span>
  )
}
