import { useState } from 'react'
import { useTagStore } from '@/stores/tagStore'
import { useAllTags } from '@/hooks/useTags'
import { TagBadge } from './TagBadge'

const COLORS = ['#C4654A', '#7A9E7E', '#5B8BD4', '#D4A65B', '#9B59B6', '#E67E22', '#6B7B8D', '#E74C3C', '#1ABC9C', '#34495E']

export function TagManager() {
  const allTags = useAllTags()
  const { createTag, deleteTag, renameTag, recolorTag } = useTagStore()
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  return (
    <div>
      <h3 className="font-display text-lg font-semibold mb-4">Tag Management</h3>
      <div className="flex gap-2 mb-4">
        <input value={newName} onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && newName.trim()) { createTag(newName.trim(), COLORS[allTags.length % COLORS.length]); setNewName('') } }}
          placeholder="New tag name..." className="flex-1 px-3 py-1.5 text-sm bg-[var(--sidebar-bg)] rounded-md outline-none focus:ring-1 focus:ring-[var(--accent)]" />
        <button onClick={() => { if (newName.trim()) { createTag(newName.trim(), COLORS[allTags.length % COLORS.length]); setNewName('') } }}
          className="px-3 py-1.5 text-sm bg-[var(--accent)] text-white rounded-md hover:opacity-90">Add</button>
      </div>
      <div className="space-y-2">
        {allTags.map((tag) => (
          <div key={tag.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-[var(--sidebar-bg)]">
            <div className="flex gap-1">
              {COLORS.map((c) => (
                <button key={c} onClick={() => recolorTag(tag.id, c)}
                  className={`w-4 h-4 rounded-full ${tag.color === c ? 'ring-2 ring-offset-1 ring-[var(--text-primary)]' : ''}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
            {editingId === tag.id ? (
              <input value={editName} onChange={(e) => setEditName(e.target.value)}
                onBlur={() => { if (editName.trim()) renameTag(tag.id, editName.trim()); setEditingId(null) }}
                onKeyDown={(e) => { if (e.key === 'Enter') { renameTag(tag.id, editName.trim()); setEditingId(null) }; if (e.key === 'Escape') setEditingId(null) }}
                className="flex-1 text-sm bg-transparent outline-none border-b border-[var(--accent)]" autoFocus />
            ) : (
              <span className="flex-1 text-sm cursor-pointer" onDoubleClick={() => { setEditingId(tag.id); setEditName(tag.name) }}>
                <TagBadge tag={tag} />
              </span>
            )}
            <button onClick={() => deleteTag(tag.id)} className="text-xs text-[var(--text-secondary)] hover:text-red-500 transition-colors">Delete</button>
          </div>
        ))}
        {allTags.length === 0 && <p className="text-sm text-[var(--text-secondary)]">No tags created yet</p>}
      </div>
    </div>
  )
}
