import { useTagStore } from '@/stores/tagStore'

export function TagChart() {
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)

  const tagCounts: { name: string; color: string; count: number }[] = []
  for (const tag of Object.values(tags)) {
    const count = Object.values(fileTags).filter((ids) => ids.includes(tag.id)).length
    if (count > 0) tagCounts.push({ name: tag.name, color: tag.color, count })
  }
  tagCounts.sort((a, b) => b.count - a.count)
  const maxCount = Math.max(1, ...tagCounts.map((t) => t.count))

  if (tagCounts.length === 0) {
    return (
      <p className="text-[13px] text-text-secondary italic">
        No tagged files yet. Tag some files to see usage stats.
      </p>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {tagCounts.map((t) => (
        <div key={t.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span
            style={{
              width: 80,
              textAlign: 'right',
              fontSize: 11,
              fontFamily: '"JetBrains Mono", monospace',
              fontWeight: 600,
              color: t.color,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {t.name}
          </span>
          <div className="flex-1 bg-bg rounded-full overflow-hidden" style={{ height: 8 }}>
            <div
              style={{
                height: '100%',
                borderRadius: 99,
                width: `${(t.count / maxCount) * 100}%`,
                backgroundColor: t.color,
                boxShadow: `0 0 8px ${t.color}40`,
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          <span className="font-mono text-[11px] text-text-secondary" style={{ width: 24 }}>
            {t.count}
          </span>
        </div>
      ))}
    </div>
  )
}
