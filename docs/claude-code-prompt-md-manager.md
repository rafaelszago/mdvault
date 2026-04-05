# Claude Code Prompt — Markdown Vault (Electron Desktop App)

## What to Build

Build a desktop application using **Electron + React + TypeScript** called **"Markdown Vault"** — a local-first app to organize, search, tag, and read `.md` files generated from AI conversations (research docs, design specs, technical notes, etc.).

The core problem: I generate dozens of `.md` files across many Claude conversations and they end up scattered with no way to find, organize, or cross-reference them. This app is my personal knowledge base for AI-generated documents.

---

## Tech Stack

- **Electron** (latest stable) with electron-builder for packaging
- **React 18+** with TypeScript
- **Tailwind CSS** for styling
- **CodeMirror 6** for markdown editing (with markdown syntax highlighting)
- **marked** or **markdown-it** for rendering markdown to HTML
- **Fuse.js** for fuzzy full-text search across all files
- **chokidar** for watching the filesystem for new/changed files
- **electron-store** for persisting user settings and metadata (tags, favorites, etc.)
- **date-fns** for date formatting

---

## Core Features

### 1. Vault System (Folder-Based)
- User picks one or more **vault folders** from their filesystem (like Obsidian's vault concept)
- The app recursively scans those folders for `.md` files
- Uses **chokidar** to watch for new files, deletions, and changes in real-time
- Sidebar shows the file tree respecting the original folder structure
- Support adding/removing vault folders from settings

### 2. File Browser & Organization
- **Left sidebar**: collapsible file tree showing all vault folders and their `.md` files
- **Sort options**: by name, date modified, date created, file size
- **Filter options**: by tag, by folder, by favorites, by date range
- **Quick access section** at the top of the sidebar: Favorites, Recently Opened (last 10), Recently Added (last 10)
- Files should show a small preview snippet (first 2 lines) on hover

### 3. Reading & Editing
- **Split view**: file tree on left, content area on right
- **Two modes** toggled by a button:
  - **Read mode**: beautifully rendered markdown with proper typography, code syntax highlighting (use highlight.js), tables, task lists, images
  - **Edit mode**: CodeMirror editor with markdown syntax highlighting, line numbers, and word wrap
- **Top bar** for the open file showing: file name (editable inline for rename), file path breadcrumb, word count, estimated reading time, last modified date
- Support opening multiple files in **tabs** (like VS Code)

### 4. Tagging System
- Users can add custom **color-coded tags** to any file
- Tags are stored in electron-store (not inside the .md files themselves — don't modify the originals)
- Tag management panel in settings to create/rename/delete/recolor tags
- Filter sidebar by one or multiple tags
- Suggested tags: `research`, `design-spec`, `architecture`, `api`, `brainstorm`, `todo`, `reference`
- Bulk tagging: select multiple files and apply tags at once

### 5. Full-Text Search
- **Global search bar** (Cmd/Ctrl+K) that searches across ALL file contents and file names
- Use Fuse.js for fuzzy matching
- Search results show: file name, matched line with highlight, file path, tags
- Search should feel instant — index files on startup and update index on file changes
- Recent searches history (last 5)

### 6. Metadata & Insights Dashboard
- A small **dashboard view** (accessible from sidebar) showing:
  - Total files count
  - Files added this week / this month
  - Most used tags (bar chart)
  - Storage used
  - Word count total across all files
  - A timeline/heatmap showing when files were created (like GitHub contribution graph)

### 7. Import & Quick Capture
- **Drag & drop** `.md` files onto the app window to copy them into a vault folder
- **Quick capture button** that opens a floating window to paste markdown content and save as a new `.md` file with a title and tags
- **Import from clipboard**: detect markdown in clipboard and offer to save it

### 8. Export
- Export a single file or selection as `.pdf` (use electron's built-in print-to-PDF)
- Export all files with a specific tag as a merged single `.md` or `.pdf`
- Copy rendered HTML to clipboard (for pasting into docs/emails)

---

## UI/UX Design Direction

### Aesthetic: "Editorial Workspace" — clean, warm, typographic-focused
Think of a high-end writing app crossed with a research tool. NOT a generic file manager.

### Design Tokens
- **Background**: warm off-white `#FAF8F5` for light mode, deep charcoal `#1C1C1E` for dark mode
- **Surface**: `#FFFFFF` / `#2C2C2E`
- **Text primary**: `#1A1A1A` / `#E8E6E3`
- **Text secondary**: `#6B6B6B` / `#9A9A9A`
- **Accent**: muted terracotta `#C4654A` — used sparingly for active states, selected items, and primary actions
- **Accent secondary**: sage green `#7A9E7E` — for tags and success states
- **Border**: `#E8E4DF` / `#3A3A3C`
- **Sidebar bg**: slightly darker than main `#F3F0EB` / `#232325`

### Typography
- **Display/Headers**: `"Playfair Display"` (serif) — for file titles and the app name
- **Body/UI**: `"Source Sans 3"` (sans-serif) — for UI elements, sidebar, metadata
- **Code/Monospace**: `"JetBrains Mono"` — for code blocks and the editor
- Load from Google Fonts in the Electron renderer

### Layout
- **Three-column potential**: sidebar (240px collapsible) | file list (280px, optional) | content area (fluid)
- But default to **two-column**: sidebar with tree | content area
- Sidebar should be resizable with a drag handle
- Smooth transitions when switching views (150ms ease-out)

### Key UI Details
- Files in sidebar: show a small colored dot for each tag applied
- Active file highlighted with accent color left border (3px)
- Tabs: minimal, just text + close button, active tab has bottom accent border
- Search modal: centered overlay with large input, results appear below as you type
- Dark/light mode toggle in the bottom-left of sidebar (sun/moon icon)
- All buttons and interactive elements should have subtle hover transitions
- Use subtle box-shadows instead of harsh borders where possible
- Empty states: friendly illustrations or messages ("No files yet — add a vault folder to get started")

### Keyboard Shortcuts
- `Cmd/Ctrl + K` — Global search
- `Cmd/Ctrl + N` — Quick capture / new file
- `Cmd/Ctrl + E` — Toggle edit/read mode
- `Cmd/Ctrl + B` — Toggle sidebar
- `Cmd/Ctrl + ,` — Open settings
- `Cmd/Ctrl + W` — Close current tab
- `Cmd/Ctrl + Tab` — Next tab
- `Cmd/Ctrl + Shift + Tab` — Previous tab

---

## Architecture Notes

### Electron Process Split
- **Main process**: file system operations (read, write, watch, scan), electron-store, window management, native dialogs for folder selection, PDF export
- **Renderer process**: React app with all UI, communicates with main via IPC (contextBridge + preload script)
- Use `contextBridge.exposeInMainWorld` to expose a clean API — never use `nodeIntegration: true`

### Data Flow
- On startup: scan all vault folders → build file index (path, name, size, dates, first 200 chars) → send to renderer
- File watcher (chokidar) in main process → IPC events to renderer on add/change/unlink
- Tags and metadata stored separately in electron-store, keyed by absolute file path
- Search index (Fuse.js) built in renderer from the file index + file contents

### File Structure
```
markdown-vault/
├── electron/
│   ├── main.ts            # Main process entry
│   ├── preload.ts         # Context bridge
│   ├── fileSystem.ts      # All fs operations
│   └── store.ts           # electron-store config
├── src/
│   ├── App.tsx
│   ├── components/
│   │   ├── Sidebar/
│   │   ├── FileTree/
│   │   ├── Editor/
│   │   ├── MarkdownViewer/
│   │   ├── SearchModal/
│   │   ├── TabBar/
│   │   ├── TagManager/
│   │   ├── Dashboard/
│   │   ├── QuickCapture/
│   │   └── Settings/
│   ├── hooks/
│   │   ├── useFiles.ts
│   │   ├── useSearch.ts
│   │   ├── useTags.ts
│   │   └── useKeyboard.ts
│   ├── stores/             # zustand or context
│   │   ├── fileStore.ts
│   │   └── uiStore.ts
│   ├── types/
│   │   └── index.ts
│   └── utils/
│       ├── markdown.ts
│       └── search.ts
├── package.json
├── electron-builder.yml
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts          # Use Vite for the renderer
```

---

## Build & Package
- Use **Vite** as the bundler for the React renderer (fast HMR)
- Use **electron-builder** for packaging
- Target: macOS (.dmg), Windows (.exe), Linux (.AppImage)
- App icon: a simple vault/book icon in the terracotta accent color

---

## Implementation Order (Suggested Phases)

**Phase 1 — Foundation**
1. Scaffold Electron + React + Vite + TypeScript project
2. Set up main/renderer process communication via preload
3. Implement vault folder selection (native dialog) and recursive `.md` scanning
4. Build the sidebar file tree component
5. Build the markdown reader (read mode) with proper styling

**Phase 2 — Core Features**
6. Add CodeMirror editor (edit mode) with toggle
7. Implement tab system for multiple open files
8. Add chokidar file watcher for real-time updates
9. Build the tagging system with electron-store persistence
10. Implement global search with Fuse.js

**Phase 3 — Polish & Extras**
11. Add dark/light mode with system preference detection
12. Build the dashboard/insights view
13. Add drag-and-drop import and quick capture
14. Implement PDF export
15. Add all keyboard shortcuts
16. Add settings panel (vault management, tag management, theme)
17. Package with electron-builder

---

## Important Notes
- **Never modify the original `.md` files** unless the user explicitly edits them in edit mode. All metadata (tags, favorites, notes) lives in electron-store.
- Prioritize **read performance** — the app should open and display files instantly. Lazy-load file contents, only read full content when a file is opened.
- The app should feel **fast and native** — no loading spinners for basic operations, instant sidebar filtering, snappy tab switching.
- Handle edge cases: very large files (>1MB), broken markdown, files with no front-matter, binary files accidentally in the vault folder, permission errors.
- Use **proper error boundaries** in React and graceful error handling in the main process.
