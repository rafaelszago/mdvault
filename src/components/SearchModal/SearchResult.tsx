import { useTagStore } from '@/stores/tagStore'
import { TagBadge } from '../TagManager/TagBadge'

interface Props { name: string; path: string; matchedLine: string; onClick: () => void }

export function SearchResult({ name, path, matchedLine, onClick }: Props) {
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)
  const entryTags = (fileTags[path] ?? []).map((id) => tags[id]).filter(Boolean)

  return (
    <button onClick={onClick}
      className="w-full text-left px-4 py-3 hover:bg-[var(--sidebar-bg)] transition-colors border-b border-[var(--border)]">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-medium text-sm">{name.replace(/\.md$/, '')}</span>
        {entryTags.map((tag) => <TagBadge key={tag.id} tag={tag} small />)}
      </div>
      {matchedLine && <p className="text-xs text-[var(--text-secondary)] truncate">{matchedLine}</p>}
      <p className="text-xs text-[var(--text-secondary)] opacity-60 truncate mt-0.5">{path}</p>
    </button>
  )
}
