import { useTagStore } from '@/stores/tagStore'
import { TagBadge } from '../TagManager/TagBadge'

interface Props {
  name: string
  path: string
  matchedLine: string
  onClick: () => void
}

export function SearchResult({ name, path, matchedLine, onClick }: Props) {
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)
  const entryTags = (fileTags[path] ?? []).map((id) => tags[id]).filter(Boolean)

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left px-6 py-4 hover:bg-sidebar-bg transition-colors border-b border-border last:border-b-0"
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="font-medium text-sm">{name.replace(/\.md$/, '')}</span>
        {entryTags.map((tag) => (
          <TagBadge key={tag.id} tag={tag} small />
        ))}
      </div>
      {matchedLine && <p className="text-xs text-text-secondary truncate mb-1.5">{matchedLine}</p>}
      <p className="text-[11px] text-text-secondary opacity-50 truncate">{path}</p>
    </button>
  )
}
