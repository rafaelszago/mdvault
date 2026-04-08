import type { Tag } from '@/types'

interface Props {
  tag: Tag
  small?: boolean
  onRemove?: () => void
}

export function TagBadge({ tag, small, onRemove }: Props) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full"
      style={{
        fontSize: small ? 10 : 11,
        fontFamily: '"JetBrains Mono", monospace',
        fontWeight: 600,
        padding: small ? '1px 7px' : '2px 10px',
        backgroundColor: `${tag.color}18`,
        color: tag.color,
        border: `1px solid ${tag.color}30`,
        letterSpacing: '0.02em',
      }}
    >
      {tag.name}
      {onRemove && (
        <button onClick={onRemove} className="hover:opacity-70" style={{ marginLeft: 2 }}>
          &times;
        </button>
      )}
    </span>
  )
}
