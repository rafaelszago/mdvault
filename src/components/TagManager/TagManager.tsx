import { useState } from 'react'
import { useAllTags } from '@/hooks/useTags'
import { useTagStore } from '@/stores/tagStore'
import { TagBadge } from './TagBadge'

const COLORS = [
  '#E07A56',
  '#6ECF8E',
  '#5B8BD4',
  '#D4A65B',
  '#9B59B6',
  '#E67E22',
  '#6B7B8D',
  '#EF4444',
  '#1ABC9C',
  '#64748B',
]

export function TagManager() {
  const allTags = useAllTags()
  const { createTag, deleteTag, renameTag, recolorTag } = useTagStore()
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  return (
    <div>
      <h3
        className="text-[11px] font-mono font-semibold uppercase text-text-secondary"
        style={{ letterSpacing: '0.1em', marginBottom: 16 }}
      >
        Tag Management
      </h3>

      <div className="flex gap-2" style={{ marginBottom: 24 }}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && newName.trim()) {
              createTag(newName.trim(), COLORS[allTags.length % COLORS.length])
              setNewName('')
            }
          }}
          placeholder="New tag name..."
          className="flex-1 text-[13px] font-mono bg-surface border border-border rounded-lg text-text-primary outline-none"
          style={{ padding: '10px 14px' }}
        />
        <button
          type="button"
          onClick={() => {
            if (newName.trim()) {
              createTag(newName.trim(), COLORS[allTags.length % COLORS.length])
              setNewName('')
            }
          }}
          className="transition-all duration-150 text-[13px] font-semibold text-white bg-accent rounded-lg border-none cursor-pointer hover:-translate-y-px"
          style={{ padding: '10px 20px' }}
        >
          Add
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        {allTags.map((tag) => (
          <div
            key={tag.id}
            className="flex items-center gap-3 rounded-lg transition-colors duration-150 bg-transparent hover:bg-surface-hover"
            style={{ padding: '10px 12px' }}
          >
            <div className="flex gap-1">
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => recolorTag(tag.id, c)}
                  className={`w-4 h-4 rounded-full cursor-pointer transition-transform duration-100 hover:scale-125 border-2 ${
                    tag.color === c ? 'border-text-primary' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            {editingId === tag.id ? (
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={() => {
                  if (editName.trim()) renameTag(tag.id, editName.trim())
                  setEditingId(null)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    renameTag(tag.id, editName.trim())
                    setEditingId(null)
                  }
                  if (e.key === 'Escape') setEditingId(null)
                }}
                className="flex-1 text-[13px] font-mono bg-transparent border-none border-b border-b-accent text-text-primary outline-none"
                style={{ padding: '2px 0' }}
              />
            ) : (
              <span
                className="flex-1 cursor-pointer"
                onDoubleClick={() => {
                  setEditingId(tag.id)
                  setEditName(tag.name)
                }}
              >
                <TagBadge tag={tag} />
              </span>
            )}
            <button
              type="button"
              onClick={() => deleteTag(tag.id)}
              className="transition-colors duration-150 text-[11px] font-mono text-text-secondary bg-transparent border-none cursor-pointer hover:text-red-500"
            >
              delete
            </button>
          </div>
        ))}
        {allTags.length === 0 && (
          <p className="text-[13px] text-text-secondary italic">
            No tags created yet. Create one above to start organizing.
          </p>
        )}
      </div>
    </div>
  )
}
