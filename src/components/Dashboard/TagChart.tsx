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

  if (tagCounts.length === 0) return <p className="text-sm text-[var(--text-secondary)]">No tagged files yet</p>

  return (
    <div className="space-y-2">
      {tagCounts.map((t) => (
        <div key={t.name} className="flex items-center gap-2">
          <span className="text-xs w-24 text-right truncate text-[var(--text-secondary)]">{t.name}</span>
          <div className="flex-1 h-5 bg-[var(--sidebar-bg)] rounded overflow-hidden">
            <div className="h-full rounded transition-all" style={{ width: `${(t.count / maxCount) * 100}%`, backgroundColor: t.color }} />
          </div>
          <span className="text-xs w-8 text-[var(--text-secondary)]">{t.count}</span>
        </div>
      ))}
    </div>
  )
}
