import { useEffect, useRef, useState } from 'react'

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
      <span className="text-[8px] text-text-secondary">&#9671;</span>
      <input
        ref={inputRef}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleConfirm()
          if (e.key === 'Escape') onDone()
        }}
        onBlur={handleConfirm}
        className="text-[13px] font-semibold outline-none w-full bg-surface text-text-primary border border-accent rounded"
        style={{ padding: '1px 6px' }}
      />
    </div>
  )
}
