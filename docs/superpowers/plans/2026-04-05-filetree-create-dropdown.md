# FileTree Create Dropdown Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the `+` button in the file tree with a dropdown offering "New File" and "New Folder", and add "New File" to folder context menus.

**Architecture:** Three changes: (1) new `InlineFileInput` component mirroring `InlineFolderInput`, (2) dropdown popover on the `+` button in `FileTree.tsx`, (3) "New File" added to folder context menus in `FileTreeNode.tsx`. All creation logic already exists in `fileStore.createFile`.

**Tech Stack:** React, Zustand, TypeScript, inline styles matching existing design system vars.

---

## File Structure

| File | Action | Responsibility |
|------|--------|----------------|
| `src/components/FileTree/InlineFileInput.tsx` | Create | Inline text input for naming a new file |
| `src/components/FileTree/FileTree.tsx` | Modify | Replace `+` button direct action with dropdown popover; add root file creation state |
| `src/components/FileTree/FileTreeNode.tsx` | Modify | Add "New File" to folder context menu; add inline file creation state |

---

### Task 1: Create InlineFileInput component

**Files:**
- Create: `src/components/FileTree/InlineFileInput.tsx`
- Reference: `src/components/FileTree/InlineFolderInput.tsx` (template)

- [ ] **Step 1: Create InlineFileInput.tsx**

This mirrors `InlineFolderInput.tsx` with these differences: default name is `Untitled`, icon is `◇` instead of `▶`, and it calls `createFile` instead of `createFolder`.

```tsx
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
```

- [ ] **Step 2: Verify the file compiles**

Run: `npx tsc --noEmit`
Expected: No errors related to `InlineFileInput.tsx`

- [ ] **Step 3: Commit**

```bash
git add src/components/FileTree/InlineFileInput.tsx
git commit -m "feat: add InlineFileInput component for inline file creation"
```

---

### Task 2: Add dropdown popover to the `+` button in FileTree

**Files:**
- Modify: `src/components/FileTree/FileTree.tsx:1-222`

- [ ] **Step 1: Add imports and state**

At the top of `FileTree.tsx`, add the `InlineFileInput` import alongside the existing `InlineFolderInput` import (line 6):

```tsx
import { InlineFolderInput } from './InlineFolderInput'
import { InlineFileInput } from './InlineFileInput'
```

Inside the `FileTree` component, add two new state variables alongside the existing `creatingRootFolder` state (after line 51):

```tsx
const [creatingRootFolder, setCreatingRootFolder] = useState(false)
const [creatingRootFile, setCreatingRootFile] = useState(false)
const [showCreateDropdown, setShowCreateDropdown] = useState(false)
```

- [ ] **Step 2: Replace the `+` button with a dropdown trigger**

Replace the `+` button (lines 177-191) with a wrapper `div` that has `position: relative` to anchor the popover, the same `+` button that now toggles `showCreateDropdown`, and a conditional popover:

```tsx
<div className="ml-auto relative">
  <button
    onClick={() => setShowCreateDropdown(!showCreateDropdown)}
    title="New..."
    className="transition-colors duration-100"
    style={{
      fontSize: 15,
      color: 'var(--text-secondary)',
      lineHeight: 1,
      padding: '0 2px',
    }}
    onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)' }}
    onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)' }}
  >
    +
  </button>
  {showCreateDropdown && (
    <CreateDropdown
      onNewFile={() => { setCreatingRootFile(true); setShowCreateDropdown(false) }}
      onNewFolder={() => { setCreatingRootFolder(true); setShowCreateDropdown(false) }}
      onClose={() => setShowCreateDropdown(false)}
    />
  )}
</div>
```

- [ ] **Step 3: Add the CreateDropdown component**

Add this component above the `FileTree` export in the same file. It reuses the same styling as `ContextMenu`:

```tsx
function CreateDropdown({ onNewFile, onNewFolder, onClose }: { onNewFile: () => void; onNewFolder: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const items = [
    { label: 'New File', onClick: onNewFile },
    { label: 'New Folder', onClick: onNewFolder },
  ]

  return (
    <div
      ref={ref}
      className="absolute z-50 py-1.5"
      style={{
        right: 0,
        top: '100%',
        marginTop: 4,
        minWidth: 160,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      {items.map((item) => (
        <button
          key={item.label}
          onClick={item.onClick}
          className="w-full text-left transition-colors duration-100"
          style={{
            padding: '7px 14px',
            fontSize: '13px',
            color: 'var(--text-primary)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surface-hover)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
```

This requires adding `useRef` and `useEffect` to the React import at line 1:

```tsx
import { useMemo, useState, useRef, useEffect, type DragEvent } from 'react'
```

- [ ] **Step 4: Render InlineFileInput alongside InlineFolderInput**

In the tree rendering section (around line 206), add the `InlineFileInput` next to the existing `InlineFolderInput`. Replace the block:

```tsx
{creatingRootFolder && (
  <InlineFolderInput
    parentPath={root.path}
    depth={1}
    onDone={() => setCreatingRootFolder(false)}
    createFolder={createFolder}
  />
)}
```

With:

```tsx
{creatingRootFile && (
  <InlineFileInput
    parentPath={root.path}
    depth={1}
    onDone={() => setCreatingRootFile(false)}
    createFile={createFile}
  />
)}
{creatingRootFolder && (
  <InlineFolderInput
    parentPath={root.path}
    depth={1}
    onDone={() => setCreatingRootFolder(false)}
    createFolder={createFolder}
  />
)}
```

This also requires pulling `createFile` from the store. Add it alongside `createFolder` (around line 50):

```tsx
const createFolder = useFileStore((s) => s.createFolder)
const createFile = useFileStore((s) => s.createFile)
```

- [ ] **Step 5: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 6: Manual test**

Run: `npm run dev`
- Click the `+` button — dropdown should appear with "New File" and "New Folder"
- Click outside — dropdown should dismiss
- Click "New Folder" — inline folder input should appear (existing behavior)
- Click "New File" — inline file input should appear with "Untitled" pre-selected
- Type a name and press Enter — `.md` file should be created and opened in the editor
- Press Escape — input should dismiss without creating

- [ ] **Step 7: Commit**

```bash
git add src/components/FileTree/FileTree.tsx
git commit -m "feat: replace + button with create dropdown in file tree"
```

---

### Task 3: Add "New File" to folder context menus

**Files:**
- Modify: `src/components/FileTree/FileTreeNode.tsx:1-215`

- [ ] **Step 1: Add import and state**

Add `InlineFileInput` import at the top of `FileTreeNode.tsx`, after the existing `InlineFolderInput` import (line 5):

```tsx
import { InlineFolderInput } from './InlineFolderInput'
import { InlineFileInput } from './InlineFileInput'
```

Inside the component, add state and handler alongside the existing `creatingSubfolder` state (after line 21):

```tsx
const [creatingSubfolder, setCreatingSubfolder] = useState(false)
const [creatingFile, setCreatingFile] = useState(false)
```

Pull `createFile` from the store alongside `createFolder` (after line 25):

```tsx
const createFolder = useFileStore((s) => s.createFolder)
const createFile = useFileStore((s) => s.createFile)
```

Add a `handleNewFile` handler alongside `handleNewSubfolder` (after line 87):

```tsx
const handleNewFile = () => {
  setExpanded(true)
  setCreatingFile(true)
}
```

- [ ] **Step 2: Add "New File" to the context menu items**

In the folder context menu items array (lines 129-133), add "New File" as the first item:

```tsx
items={[
  { label: 'New File', onClick: handleNewFile },
  { label: 'New Folder', onClick: handleNewSubfolder },
  { label: 'Reveal in Finder', onClick: () => window.api.showItemInFolder(entry.path) },
  { label: 'Move to Trash', onClick: () => window.api.trashFile(entry.path), danger: true },
]}
```

- [ ] **Step 3: Render InlineFileInput in the expanded children area**

In the expanded children section (around line 137), add `InlineFileInput` alongside `InlineFolderInput`:

```tsx
{expanded && (
  <>
    {creatingFile && (
      <InlineFileInput
        parentPath={entry.path}
        depth={depth + 1}
        onDone={() => setCreatingFile(false)}
        createFile={createFile}
      />
    )}
    {creatingSubfolder && (
      <InlineFolderInput
        parentPath={entry.path}
        depth={depth + 1}
        onDone={() => setCreatingSubfolder(false)}
        createFolder={createFolder}
      />
    )}
    {entry.children?.map((child) => (
      <FileTreeNode key={child.path} entry={child} depth={depth + 1} />
    ))}
  </>
)}
```

- [ ] **Step 4: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors

- [ ] **Step 5: Manual test**

Run: `npm run dev`
- Right-click a folder — context menu should show "New File", "New Folder", "Reveal in Finder", "Move to Trash"
- Click "New File" — folder expands (if collapsed), inline file input appears with "Untitled" selected
- Type a name and press Enter — `.md` file created inside that folder and opened
- Press Escape — input dismissed

- [ ] **Step 6: Commit**

```bash
git add src/components/FileTree/FileTreeNode.tsx
git commit -m "feat: add New File option to folder context menus"
```
