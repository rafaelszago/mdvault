import { useState, useRef, useEffect } from 'react'

interface Props {
  parentPath: string
  depth: number
  onDone: () => void
  createFile: (folder: string, name: string, content: string) => Promise<void>
}

export function InlineFileInput({ parentPath, depth, onDone, createFile }: Props) {
  const [name, setName] = useState('Untitled')
  const inputRef = useRef<HTMLInputElement>(null)
  const leftPad = depth * 14 + 12

  useEffect(() => {
    inputRef.current?.select()
  }, [])

  const handleConfirm = async () => {
    const trimmed = name.trim()
    if (!trimmed) {
      onDone()
      return
    }
    try {
      await createFile(parentPath, trimmed, '')
    } catch (err) {
      console.error('Failed to create file:', err)
    }
    onDone()
  }

  return (
    <div
      className="flex items-center gap-1.5"
      style={{ paddingLeft: leftPad, paddingTop: 3, paddingBottom: 3, paddingRight: 8 }}
    >
      <span style={{ fontSize: '8px', color: 'var(--text-secondary)' }}>&#9671;</span>
      <input
        ref={inputRef}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleConfirm()
          if (e.key === 'Escape') onDone()
        }}
        onBlur={handleConfirm}
        autoFocus
        className="text-[13px] font-semibold outline-none"
        style={{
          background: 'var(--surface)',
          color: 'var(--text-primary)',
          border: '1px solid var(--accent)',
          borderRadius: 4,
          padding: '1px 6px',
          width: '100%',
        }}
      />
    </div>
  )
}
