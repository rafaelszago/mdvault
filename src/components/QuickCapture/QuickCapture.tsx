import { useEffect, useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useTagStore } from '@/stores/tagStore'

export function QuickCapture() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const vaultPaths = useFileStore((s) => s.vaultPaths)
  const createFile = useFileStore((s) => s.createFile)
  const tags = useTagStore((s) => s.tags)
  const tagFile = useTagStore((s) => s.tagFile)

  useEffect(() => {
    window.api.readClipboard().then((text) => {
      if (text && (text.includes('#') || text.includes('```') || text.includes('- ')))
        setContent(text)
    })
  }, [])

  const handleSave = async () => {
    if (!title.trim() || vaultPaths.length === 0) return
    const folder = vaultPaths[0]
    await createFile(folder, title.trim(), content)
    const filePath = `${folder}/${title.trim().endsWith('.md') ? title.trim() : `${title.trim()}.md`}`
    for (const tagId of selectedTags) tagFile(filePath, tagId)
    setTitle('')
    setContent('')
    setSelectedTags([])
  }

  const toggleTag = (id: string) =>
    setSelectedTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]))

  return (
    <div className="h-screen flex flex-col bg-bg p-4">
      <h2 className="font-display text-lg font-semibold mb-3">Quick Capture</h2>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title..."
        className="w-full px-3 py-2 mb-3 text-sm bg-surface border border-border rounded-md outline-none focus:ring-1 focus:ring-accent"
      />
      {Object.values(tags).length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {Object.values(tags).map((tag) => (
            <button
              type="button"
              key={tag.id}
              onClick={() => toggleTag(tag.id)}
              className={`text-xs px-2 py-0.5 rounded-full transition-colors ${selectedTags.includes(tag.id) ? 'text-white' : 'opacity-50'}`}
              style={{
                backgroundColor: selectedTags.includes(tag.id) ? tag.color : `${tag.color}30`,
              }}
            >
              {tag.name}
            </button>
          ))}
        </div>
      )}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Paste or type markdown content..."
        className="flex-1 w-full px-3 py-2 mb-3 text-sm font-mono bg-surface border border-border rounded-md outline-none resize-none focus:ring-1 focus:ring-accent"
      />
      <button
        type="button"
        onClick={handleSave}
        disabled={!title.trim() || vaultPaths.length === 0}
        className="w-full py-2 text-sm bg-accent text-white rounded-md hover:opacity-90 disabled:opacity-40 transition-opacity"
      >
        Save to {vaultPaths[0]?.split('/').pop() ?? 'vault'}
      </button>
      {vaultPaths.length === 0 && (
        <p className="text-xs text-red-500 mt-2">Add a vault folder in the main app first</p>
      )}
    </div>
  )
}
