import { useState } from 'react'
import { useAllTags } from '@/hooks/useTags'
import { useTagStore } from '@/stores/tagStore'

interface Props {
  filePath: string
  onClose: () => void
}

const DEFAULT_SUGGESTIONS = [
  { name: 'research', color: '#C4654A' },
  { name: 'design-spec', color: '#7A9E7E' },
  { name: 'architecture', color: '#5B8BD4' },
  { name: 'api', color: '#D4A65B' },
  { name: 'brainstorm', color: '#9B59B6' },
  { name: 'todo', color: '#E67E22' },
  { name: 'reference', color: '#6B7B8D' },
]

export function TagPicker({ filePath, onClose }: Props) {
  const allTags = useAllTags()
  const fileTags = useTagStore((s) => s.fileTags[filePath] ?? [])
  const { tagFile, untagFile, createTag } = useTagStore()
  const [newTagName, setNewTagName] = useState('')

  const handleToggle = (tagId: string) => {
    if (fileTags.includes(tagId)) untagFile(filePath, tagId)
    else tagFile(filePath, tagId)
  }

  const handleCreateAndApply = (name: string, color: string) => {
    createTag(name, color)
    setTimeout(() => {
      const tags = useTagStore.getState().tags
      const newTag = Object.values(tags).find((t) => t.name === name)
      if (newTag) tagFile(filePath, newTag.id)
    }, 0)
  }

  return (
    <div className="absolute z-50 right-0 top-full mt-1 w-56 bg-surface rounded-lg shadow-lg border border-border overflow-hidden">
      <div className="p-2 border-b border-border">
        <input
          value={newTagName}
          onChange={(e) => setNewTagName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && newTagName.trim()) {
              handleCreateAndApply(newTagName.trim(), '#C4654A')
              setNewTagName('')
            }
            if (e.key === 'Escape') onClose()
          }}
          placeholder="New tag or filter..."
          className="w-full text-sm bg-transparent outline-none"
        />
      </div>
      <div className="max-h-48 overflow-y-auto p-1">
        {allTags.length === 0 && (
          <div className="p-2">
            <p className="text-xs text-text-secondary mb-2">Suggested tags:</p>
            {DEFAULT_SUGGESTIONS.map((s) => (
              <button
                type="button"
                key={s.name}
                onClick={() => handleCreateAndApply(s.name, s.color)}
                className="flex items-center gap-2 w-full px-2 py-1 text-sm rounded hover:bg-sidebar-bg transition-colors"
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name}
              </button>
            ))}
          </div>
        )}
        {allTags.map((tag) => (
          <button
            type="button"
            key={tag.id}
            onClick={() => handleToggle(tag.id)}
            className="flex items-center gap-2 w-full px-2 py-1 text-sm rounded hover:bg-sidebar-bg transition-colors"
          >
            <span
              className={`w-3 h-3 rounded-full border-2 ${fileTags.includes(tag.id) ? '' : 'border-dashed'}`}
              style={{
                backgroundColor: fileTags.includes(tag.id) ? tag.color : 'transparent',
                borderColor: tag.color,
              }}
            />
            {tag.name}
          </button>
        ))}
      </div>
    </div>
  )
}
