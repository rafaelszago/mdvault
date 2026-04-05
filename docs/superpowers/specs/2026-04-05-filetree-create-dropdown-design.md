# FileTree Create Dropdown

Replace the `+` button in the file tree toolbar with a dropdown that offers "New File" and "New Folder" options. Also add "New File" to folder context menus.

## 1. The `+` button dropdown

**File:** `src/components/FileTree/FileTree.tsx`

The `+` button (line 177) changes from directly triggering folder creation to toggling a small popover dropdown. The popover:

- Anchors below the `+` button (bottom-right aligned)
- Contains two items: **New File** and **New Folder**
- Uses the same visual style as `ContextMenu` (dark surface background, `var(--border)` border, border-radius 10, `var(--shadow-lg)` box shadow)
- Dismisses on item click or click-outside

**New File** sets state to show an `InlineFileInput` at the vault root.
**New Folder** keeps existing behavior — sets `creatingRootFolder` to show `InlineFolderInput`.

State changes in `FileTree.tsx`:
- Replace `creatingRootFolder` boolean with a more general approach, or add a parallel `creatingRootFile` boolean
- Add `showCreateDropdown` boolean to control the popover visibility

## 2. InlineFileInput component

**New file:** `src/components/FileTree/InlineFileInput.tsx`

Nearly identical to `InlineFolderInput` with these differences:

- Default name: `Untitled` (pre-selected on mount for easy overwrite)
- Shows a simple text marker (e.g. `◇` or `·`) instead of the folder arrow `▶`, keeping it minimal and consistent with the app's text-based aesthetic
- On **Enter** or **blur**: calls `fileStore.createFile(parentPath, trimmedName, '')` — creates the `.md` file with empty content and opens it in the editor
- On **Escape**: calls `onDone()` to cancel without creating

Props interface:
```ts
interface Props {
  parentPath: string
  depth: number
  onDone: () => void
  createFile: (folder: string, name: string, content: string) => Promise<void>
}
```

## 3. Folder context menu — add "New File"

**File:** `src/components/FileTree/FileTreeNode.tsx`

In the folder context menu (line 129), add "New File" as the first item. The updated menu order:

1. **New File** — expands the folder if collapsed, shows `InlineFileInput` inside it
2. New Folder — existing behavior
3. Reveal in Finder — existing behavior
4. Move to Trash — existing behavior

State changes in `FileTreeNode.tsx`:
- Add `creatingFile` boolean state (parallel to existing `creatingSubfolder`)
- Add `handleNewFile` handler that sets `expanded(true)` and `creatingFile(true)`
- Render `InlineFileInput` alongside `InlineFolderInput` in the expanded children area

## Summary of files changed

| File | Change |
|------|--------|
| `src/components/FileTree/FileTree.tsx` | Replace direct folder creation with dropdown popover; add file creation state |
| `src/components/FileTree/InlineFileInput.tsx` | New component — inline file name input |
| `src/components/FileTree/FileTreeNode.tsx` | Add "New File" to folder context menu; add inline file creation state |
