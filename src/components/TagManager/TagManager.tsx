import { useState } from 'react'
import { useTagStore } from '@/stores/tagStore'
import { useAllTags } from '@/hooks/useTags'
import { TagBadge } from './TagBadge'

const COLORS = ['#E07A56', '#6ECF8E', '#5B8BD4', '#D4A65B', '#9B59B6', '#E67E22', '#6B7B8D', '#EF4444', '#1ABC9C', '#64748B']

export function TagManager() {
  const allTags = useAllTags()
  const { createTag, deleteTag, renameTag, recolorTag } = useTagStore()
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  return (
    <div>
      <h3 style={{
        fontSize: 11,
        fontFamily: '"JetBrains Mono", monospace',
        fontWeight: 600,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--text-secondary)',
        marginBottom: 16,
      }}>Tag Management</h3>

      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && newName.trim()) { createTag(newName.trim(), COLORS[allTags.length % COLORS.length]); setNewName('') }
          }}
          placeholder="New tag name..."
          style={{
            flex: 1,
            padding: '10px 14px',
            fontSize: 13,
            fontFamily: '"JetBrains Mono", monospace',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            color: 'var(--text-primary)',
            outline: 'none',
          }}
        />
        <button
          onClick={() => { if (newName.trim()) { createTag(newName.trim(), COLORS[allTags.length % COLORS.length]); setNewName('') } }}
          className="transition-all duration-150"
          style={{
            padding: '10px 20px',
            fontSize: 13,
            fontWeight: 600,
            color: '#fff',
            background: 'var(--accent)',
            borderRadius: 8,
            border: 'none',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)' }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)' }}
        >
          Add
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {allTags.map((tag) => (
          <div
            key={tag.id}
            className="transition-colors duration-150"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 12px',
              borderRadius: 8,
              background: 'transparent',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surface-hover)' }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
          >
            <div style={{ display: 'flex', gap: 4 }}>
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => recolorTag(tag.id, c)}
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    backgroundColor: c,
                    border: tag.color === c ? '2px solid var(--text-primary)' : '2px solid transparent',
                    cursor: 'pointer',
                    transition: 'transform 0.1s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.2)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)' }}
                />
              ))}
            </div>
            {editingId === tag.id ? (
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={() => { if (editName.trim()) renameTag(tag.id, editName.trim()); setEditingId(null) }}
                onKeyDown={(e) => { if (e.key === 'Enter') { renameTag(tag.id, editName.trim()); setEditingId(null) }; if (e.key === 'Escape') setEditingId(null) }}
                style={{
                  flex: 1,
                  fontSize: 13,
                  fontFamily: '"JetBrains Mono", monospace',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid var(--accent)',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  padding: '2px 0',
                }}
                autoFocus
              />
            ) : (
              <span style={{ flex: 1, cursor: 'pointer' }} onDoubleClick={() => { setEditingId(tag.id); setEditName(tag.name) }}>
                <TagBadge tag={tag} />
              </span>
            )}
            <button
              onClick={() => deleteTag(tag.id)}
              className="transition-colors duration-150"
              style={{
                fontSize: 11,
                fontFamily: '"JetBrains Mono", monospace',
                color: 'var(--text-secondary)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#EF4444' }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)' }}
            >
              delete
            </button>
          </div>
        ))}
        {allTags.length === 0 && (
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            No tags created yet. Create one above to start organizing.
          </p>
        )}
      </div>
    </div>
  )
}
