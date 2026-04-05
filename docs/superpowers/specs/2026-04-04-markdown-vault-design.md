# Markdown Vault — Design Spec

## Overview

A local-first Electron desktop app to organize, search, tag, and read `.md` files generated from AI conversations. Personal knowledge base for AI-generated documents.

**Target platform:** macOS only (V1)

## Decisions Made

- **State management:** Zustand (3 independent stores)
- **Markdown rendering:** markdown-it + highlight.js for code blocks
- **Architecture:** Thin Main / Fat Renderer — main process is a minimal OS service, all business logic in renderer
- **Fonts:** Google Fonts CDN (Playfair Display, Source Sans 3, JetBrains Mono)

## Tech Stack

- Electron (latest stable) + electron-builder (macOS .dmg)
- React 18+ with TypeScript
- Vite for renderer bundling
- Tailwind CSS
- CodeMirror 6 (markdown editing)
- markdown-it + highlight.js (rendering)
- Fuse.js (fuzzy full-text search)
- chokidar (filesystem watching)
- electron-store (settings/metadata persistence)
- date-fns (date formatting)
- Zustand (state management)

---

## Architecture

### Electron Process Split

**Main process** (`electron/main.ts`) — minimal OS service:
- Window management (main window + quick capture floating window)
- Native dialogs (folder picker, save dialogs)
- File system operations via `electron/fileSystem.ts`
- Chokidar watcher — emits IPC events: `file:added`, `file:changed`, `file:removed`
- PDF export via `webContents.printToPDF()`
- electron-store read/write via `electron/store.ts`

**Preload** (`electron/preload.ts`) — typed `window.api` via `contextBridge`:

```typescript
interface ElectronAPI {
  // File operations
  scanVault(path: string): Promise<FileEntry[]>
  readFile(path: string): Promise<string>
  writeFile(path: string, content: string): Promise<void>
  renameFile(oldPath: string, newPath: string): Promise<void>
  createFile(folder: string, name: string, content: string): Promise<string>
  copyFileToVault(source: string, destFolder: string): Promise<string>
  trashFile(path: string): Promise<void>

  // Dialogs
  selectFolder(): Promise<string | null>
  selectSavePath(defaultName: string): Promise<string | null>

  // Watcher
  watchVault(path: string): void
  unwatchVault(path: string): void
  onFileEvent(callback: (event: FileEvent) => void): () => void

  // Store
  getSettings(): Promise<Settings>
  saveSettings(settings: Settings): Promise<void>
  getTags(): Promise<TagStore>
  saveTags(tags: TagStore): Promise<void>
  getFavorites(): Promise<string[]>
  saveFavorites(paths: string[]): Promise<void>
  getRecentlyOpened(): Promise<string[]>
  saveRecentlyOpened(paths: string[]): Promise<void>

  // Export
  exportPDF(html: string, outputPath: string): Promise<void>

  // Clipboard
  readClipboard(): Promise<string>
  writeClipboardHTML(html: string): Promise<void>

  // Shell
  showItemInFolder(path: string): void
}
```

**Renderer** — React app with Zustand stores. Calls `window.api.*` for OS operations.

`nodeIntegration: false`, `contextIsolation: true` — always.

---

## State Management (Zustand)

### fileStore

```typescript
interface FileStore {
  // State
  vaultPaths: string[]
  files: Map<string, FileEntry>         // keyed by absolute path
  fileContents: Map<string, string>     // lazy-loaded, only open files
  openTabs: TabInfo[]                   // { path, scrollPosition }
  activeTabPath: string | null
  recentlyOpened: string[]              // last 10
  recentlyAdded: string[]              // last 10 by creation date

  // Actions
  addVault(path: string): Promise<void>
  removeVault(path: string): void
  openFile(path: string): Promise<void>
  closeTab(path: string): void
  switchTab(path: string): void
  reorderTab(fromIndex: number, toIndex: number): void
  renameFile(oldPath: string, newName: string): Promise<void>
  saveFile(path: string, content: string): Promise<void>
  createFile(folder: string, name: string, content: string): Promise<void>
  handleFileEvent(event: FileEvent): void
}
```

### tagStore

```typescript
interface TagStore {
  tags: Map<string, Tag>                // { id, name, color }
  fileTags: Map<string, string[]>       // file path -> tag IDs
  favorites: Set<string>

  createTag(name: string, color: string): void
  deleteTag(id: string): void
  renameTag(id: string, name: string): void
  recolorTag(id: string, color: string): void
  tagFile(path: string, tagId: string): void
  untagFile(path: string, tagId: string): void
  bulkTag(paths: string[], tagId: string): void
  toggleFavorite(path: string): void
}
```

Persisted to electron-store. Hydrated on startup, written on every mutation.

### uiStore

```typescript
interface UIStore {
  sidebarVisible: boolean
  sidebarWidth: number
  theme: 'light' | 'dark' | 'system'
  activeView: 'files' | 'dashboard' | 'settings'
  editMode: boolean
  searchOpen: boolean
  sortBy: 'name' | 'modified' | 'created' | 'size'
  sortDirection: 'asc' | 'desc'
  filterTags: string[]
  filterFolder: string | null
}
```

No store references another store. Components compose from multiple stores.

---

## Component Architecture

```
App
+-- TitleBar (custom, draggable)
+-- SearchModal (overlay, Cmd+K)
+-- QuickCaptureWindow (separate Electron BrowserWindow)
+-- MainLayout
    +-- Sidebar (resizable, 240px default)
    |   +-- QuickAccess (Favorites, Recently Opened, Recently Added)
    |   +-- FileTree (collapsible, recursive)
    |   |   +-- FileTreeNode (file/folder, tag color dots)
    |   +-- SidebarNav (Files / Dashboard / Settings)
    |   +-- ThemeToggle (sun/moon, bottom-left)
    +-- ContentArea
        +-- TabBar
        |   +-- Tab (name + close, accent bottom border when active)
        +-- FileInfoBar (name, breadcrumb, word count, reading time, modified)
        +-- ContentPanel
            +-- MarkdownViewer (read mode)
            +-- Editor (edit mode, CodeMirror 6)
```

### Key Components

**FileTree** — recursive. Right-click context menu: open, rename, tag, favorite, reveal in Finder, delete. Multi-select (Shift+click, Cmd+click) for bulk tagging.

**SearchModal** — centered overlay, large input, results stream below (debounced 150ms). Shows: file name, matched line with highlight, path, tags. Last 5 searches stored.

**MarkdownViewer** — markdown-it output in styled container. highlight.js for code. Tables, task lists, images (resolved relative to file path).

**Editor** — CodeMirror 6 with markdown language, line numbers, word wrap. Debounced 500ms auto-save.

**Dashboard** — stat cards (total files, files this week/month, storage, total words) + tag bar chart + creation heatmap. SVG-based, no charting library.

**Settings** — tabbed: Vault Management, Tag Management, Appearance, Keyboard Shortcuts (display only).

**QuickCapture** — separate BrowserWindow (400x500). Title input, tag selector, textarea, save button. Saves to default vault folder.

---

## Data Flow

### Startup

1. Main loads settings from electron-store (vault paths, tags, favorites, theme)
2. For each vault path: `scanVault()` returns `FileEntry[]` (path, name, size, created, modified, 200-char preview)
3. Send to renderer via IPC
4. Renderer hydrates stores
5. Start chokidar watchers per vault path
6. Build initial Fuse.js index from file names + previews
7. App is interactive
8. Background: progressively read all file contents in batches (10 files, 50ms delay) to build full search index

### Opening a File

1. Click file in tree/search → `fileStore.openFile(path)`
2. Check `fileContents` cache → if miss, call `window.api.readFile(path)`
3. Cache content, add to `openTabs`, set `activeTabPath`
4. Update `recentlyOpened`
5. Update Fuse.js index with full content

### Editing & Saving

1. Toggle edit mode → CodeMirror loads from `fileContents`
2. On change (debounced 500ms): update store + call `window.api.writeFile()`
3. Chokidar fires `file:changed` — handler detects self-write via timestamp comparison, skips re-index

### External File Changes

- `file:added` → add to files map, update recentlyAdded, re-index
- `file:changed` → update metadata, if open: show "changed externally" notification with reload option
- `file:removed` → remove from files map, close tab if open, remove from index, keep tags (don't GC)

### Tag Persistence

- Every mutation writes full state to electron-store immediately
- Keyed by absolute path — orphaned on file move (acceptable for V1)

---

## UI/UX Design

### Design Tokens

| Token | Light | Dark |
|-------|-------|------|
| Background | `#FAF8F5` | `#1C1C1E` |
| Surface | `#FFFFFF` | `#2C2C2E` |
| Text primary | `#1A1A1A` | `#E8E6E3` |
| Text secondary | `#6B6B6B` | `#9A9A9A` |
| Accent | `#C4654A` (terracotta) | same |
| Accent secondary | `#7A9E7E` (sage) | same |
| Border | `#E8E4DF` | `#3A3A3C` |
| Sidebar bg | `#F3F0EB` | `#232325` |

### Typography

- Display/Headers: Playfair Display (serif) — file titles, app name
- Body/UI: Source Sans 3 (sans-serif) — sidebar, metadata, UI elements
- Code: JetBrains Mono — code blocks, editor

### Layout

- Default two-column: sidebar (240px, resizable, collapsible) | content area (fluid)
- Smooth transitions: 150ms ease-out
- Sidebar resizable via drag handle

### UI Details

- Tag color dots on files in sidebar
- Active file: 3px accent left border
- Tabs: minimal, text + close, active has bottom accent border
- Search: centered overlay with large input
- Theme toggle: sun/moon icon, bottom-left of sidebar
- Subtle hover transitions on all interactive elements
- Box-shadows over harsh borders
- Empty states with friendly messages

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Cmd+K | Global search |
| Cmd+N | Quick capture / new file |
| Cmd+E | Toggle edit/read mode |
| Cmd+B | Toggle sidebar |
| Cmd+, | Open settings |
| Cmd+W | Close current tab |
| Cmd+Option+Right | Next tab |
| Cmd+Option+Left | Previous tab |

---

## Features

### 1. Vault System
- Pick vault folders via native dialog
- Recursive `.md` scan
- Chokidar real-time watching
- Sidebar file tree respecting folder structure
- Add/remove vaults from settings

### 2. File Browser & Organization
- Collapsible file tree in left sidebar
- Sort: name, date modified, date created, file size
- Filter: by tag, folder, favorites, date range
- Quick access: Favorites, Recently Opened (10), Recently Added (10)
- Hover preview: first 2 lines

### 3. Reading & Editing
- Split view: tree left, content right
- Read mode: markdown-it + highlight.js, proper typography
- Edit mode: CodeMirror 6 with markdown highlighting
- Top bar: editable file name, breadcrumb, word count, reading time, modified date
- Tab system for multiple open files

### 4. Tagging System
- Custom color-coded tags
- Stored in electron-store (never modify .md files)
- Tag management in settings (CRUD + recolor)
- Filter by tags
- Default suggested tags: research, design-spec, architecture, api, brainstorm, todo, reference
- Bulk tagging via multi-select

### 5. Full-Text Search
- Cmd+K global search across content and file names
- Fuse.js fuzzy matching
- Results: file name, matched line with highlight, path, tags
- Progressive indexing (previews first, full content in background)
- Last 5 recent searches

### 6. Dashboard
- Total files, files this week/month, storage used, total word count
- Tag usage bar chart (SVG)
- File creation heatmap (SVG, GitHub-style)

### 7. Import & Quick Capture
- Drag & drop .md files onto app → copy to vault
- Quick capture floating window (title, tags, textarea, save)
- Clipboard detection for markdown content

### 8. Export
- Single file or selection → PDF (electron printToPDF)
- Export by tag → merged .md or .pdf
- Copy rendered HTML to clipboard

---

## File Structure

```
markdown-vault/
+-- electron/
|   +-- main.ts              # Main process entry
|   +-- preload.ts           # Context bridge (typed window.api)
|   +-- fileSystem.ts        # All fs operations + chokidar
|   +-- store.ts             # electron-store config & helpers
+-- src/
|   +-- App.tsx
|   +-- main.tsx             # React entry point
|   +-- components/
|   |   +-- Layout/
|   |   |   +-- MainLayout.tsx
|   |   |   +-- TitleBar.tsx
|   |   +-- Sidebar/
|   |   |   +-- Sidebar.tsx
|   |   |   +-- QuickAccess.tsx
|   |   |   +-- SidebarNav.tsx
|   |   |   +-- ThemeToggle.tsx
|   |   +-- FileTree/
|   |   |   +-- FileTree.tsx
|   |   |   +-- FileTreeNode.tsx
|   |   |   +-- ContextMenu.tsx
|   |   +-- Editor/
|   |   |   +-- Editor.tsx
|   |   +-- MarkdownViewer/
|   |   |   +-- MarkdownViewer.tsx
|   |   +-- SearchModal/
|   |   |   +-- SearchModal.tsx
|   |   |   +-- SearchResult.tsx
|   |   +-- TabBar/
|   |   |   +-- TabBar.tsx
|   |   |   +-- Tab.tsx
|   |   +-- TagManager/
|   |   |   +-- TagManager.tsx
|   |   |   +-- TagBadge.tsx
|   |   |   +-- TagPicker.tsx
|   |   +-- Dashboard/
|   |   |   +-- Dashboard.tsx
|   |   |   +-- StatCard.tsx
|   |   |   +-- TagChart.tsx
|   |   |   +-- Heatmap.tsx
|   |   +-- QuickCapture/
|   |   |   +-- QuickCapture.tsx
|   |   +-- Settings/
|   |   |   +-- Settings.tsx
|   |   |   +-- VaultSettings.tsx
|   |   |   +-- TagSettings.tsx
|   |   |   +-- AppearanceSettings.tsx
|   |   +-- FileInfoBar/
|   |   |   +-- FileInfoBar.tsx
|   |   +-- ContentArea/
|   |       +-- ContentArea.tsx
|   +-- hooks/
|   |   +-- useFiles.ts
|   |   +-- useSearch.ts
|   |   +-- useTags.ts
|   |   +-- useKeyboard.ts
|   +-- stores/
|   |   +-- fileStore.ts
|   |   +-- tagStore.ts
|   |   +-- uiStore.ts
|   +-- types/
|   |   +-- index.ts
|   |   +-- electron.d.ts    # window.api type declarations
|   +-- utils/
|   |   +-- markdown.ts      # markdown-it setup + plugins
|   |   +-- search.ts        # Fuse.js setup + indexing
|   |   +-- format.ts        # word count, reading time, date formatting
|   +-- styles/
|       +-- globals.css       # Tailwind imports + custom typography
|       +-- markdown.css      # Rendered markdown styles
+-- package.json
+-- electron-builder.yml
+-- tailwind.config.ts
+-- tsconfig.json
+-- tsconfig.node.json        # For electron/ files
+-- vite.config.ts
+-- index.html
```

---

## Edge Cases & Error Handling

- **Large files (>1MB):** Show warning before opening in editor, render read-only by default
- **Broken markdown:** markdown-it is lenient — renders what it can
- **Binary files in vault:** Skip non-`.md` files during scan
- **Permission errors:** Catch and show user-friendly error toast, skip file
- **Missing vault folder:** Detect on startup, show warning, offer to remove from settings
- **File rename conflicts:** Check for existing file before rename, show error if conflict
- **React error boundaries:** Wrap ContentArea and Sidebar independently so one crash doesn't take down the other

---

## Important Constraints

- **Never modify .md files** unless user explicitly edits in edit mode
- **Lazy-load content** — only read full file when opened
- **No loading spinners** for basic operations — instant sidebar filtering, snappy tabs
- **nodeIntegration: false, contextIsolation: true** — always
