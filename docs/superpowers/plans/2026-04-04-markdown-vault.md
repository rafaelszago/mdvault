# Markdown Vault Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local-first Electron desktop app (macOS) to organize, search, tag, and read markdown files — a personal knowledge base for AI-generated documents.

**Architecture:** Thin Main / Fat Renderer. Electron main process handles only OS operations (fs, dialogs, native APIs). All business logic (search, filtering, state) lives in the React renderer with Zustand stores. IPC via typed contextBridge preload.

**Tech Stack:** Electron, React 18, TypeScript, Vite, Tailwind CSS, Zustand, CodeMirror 6, markdown-it, highlight.js, Fuse.js, chokidar, electron-store, date-fns

---

## File Map

### New files — Electron layer
| File | Responsibility |
|------|---------------|
| `electron/main.ts` | Main process: window management, IPC handlers, app lifecycle |
| `electron/preload.ts` | Context bridge exposing typed `window.api` |
| `electron/fileSystem.ts` | All fs operations: scan, read, write, rename, trash, chokidar watchers |
| `electron/store.ts` | electron-store schema, getters/setters for settings, tags, favorites |

### New files — React renderer
| File | Responsibility |
|------|---------------|
| `src/main.tsx` | React entry point, renders App |
| `src/App.tsx` | Root component, startup hydration, keyboard listener |
| `src/types/index.ts` | All shared TypeScript interfaces |
| `src/types/electron.d.ts` | `window.api` type declaration |
| `src/stores/fileStore.ts` | Zustand: files, tabs, vaults, recently opened/added |
| `src/stores/tagStore.ts` | Zustand: tags, fileTags, favorites — persisted to electron-store |
| `src/stores/uiStore.ts` | Zustand: theme, sidebar, sort, filters, active view |
| `src/utils/format.ts` | Word count, reading time, date formatting |
| `src/utils/markdown.ts` | markdown-it instance with highlight.js |
| `src/utils/search.ts` | Fuse.js index management |
| `src/hooks/useKeyboard.ts` | Global keyboard shortcut handler |
| `src/hooks/useSearch.ts` | Search state, debounced query, results |
| `src/hooks/useFiles.ts` | File watcher event listener, startup hydration |
| `src/hooks/useTags.ts` | Tag convenience selectors |
| `src/styles/globals.css` | Tailwind imports, Google Fonts, CSS variables |
| `src/styles/markdown.css` | Rendered markdown typography styles |
| `src/components/Layout/MainLayout.tsx` | Two-column layout: sidebar + content |
| `src/components/Layout/TitleBar.tsx` | Custom draggable title bar |
| `src/components/Sidebar/Sidebar.tsx` | Sidebar container with resize handle |
| `src/components/Sidebar/QuickAccess.tsx` | Favorites, recently opened/added sections |
| `src/components/Sidebar/SidebarNav.tsx` | View switcher: Files / Dashboard / Settings |
| `src/components/Sidebar/ThemeToggle.tsx` | Sun/moon dark mode toggle |
| `src/components/FileTree/FileTree.tsx` | Recursive tree from file entries |
| `src/components/FileTree/FileTreeNode.tsx` | Single file/folder node with tag dots |
| `src/components/FileTree/ContextMenu.tsx` | Right-click menu for file operations |
| `src/components/TabBar/TabBar.tsx` | Tab strip container |
| `src/components/TabBar/Tab.tsx` | Single tab with close button |
| `src/components/FileInfoBar/FileInfoBar.tsx` | File metadata bar above content |
| `src/components/ContentArea/ContentArea.tsx` | Orchestrates viewer/editor based on mode |
| `src/components/MarkdownViewer/MarkdownViewer.tsx` | Rendered markdown display |
| `src/components/Editor/Editor.tsx` | CodeMirror 6 markdown editor |
| `src/components/SearchModal/SearchModal.tsx` | Global search overlay |
| `src/components/SearchModal/SearchResult.tsx` | Single search result row |
| `src/components/TagManager/TagBadge.tsx` | Small colored tag pill |
| `src/components/TagManager/TagPicker.tsx` | Tag selector dropdown for files |
| `src/components/TagManager/TagManager.tsx` | Tag CRUD panel (used in settings) |
| `src/components/Settings/Settings.tsx` | Settings container with tabs |
| `src/components/Settings/VaultSettings.tsx` | Add/remove vault folders |
| `src/components/Settings/TagSettings.tsx` | Tag management wrapper |
| `src/components/Settings/AppearanceSettings.tsx` | Theme selection |
| `src/components/Dashboard/Dashboard.tsx` | Dashboard container |
| `src/components/Dashboard/StatCard.tsx` | Single stat display card |
| `src/components/Dashboard/TagChart.tsx` | SVG bar chart of tag usage |
| `src/components/Dashboard/Heatmap.tsx` | SVG GitHub-style creation heatmap |
| `src/components/QuickCapture/QuickCapture.tsx` | Quick capture form (used in floating window) |

### New files — Config
| File | Responsibility |
|------|---------------|
| `package.json` | Dependencies, scripts |
| `tsconfig.json` | Renderer TypeScript config |
| `tsconfig.node.json` | Electron/Node TypeScript config |
| `vite.config.ts` | Vite config for renderer + electron |
| `tailwind.config.ts` | Tailwind design tokens |
| `electron-builder.yml` | macOS packaging config |
| `index.html` | Electron renderer HTML entry |

### Test files
| File | Tests for |
|------|-----------|
| `src/utils/__tests__/format.test.ts` | Word count, reading time, date formatting |
| `src/utils/__tests__/markdown.test.ts` | Markdown rendering |
| `src/utils/__tests__/search.test.ts` | Fuse.js indexing and search |
| `src/stores/__tests__/fileStore.test.ts` | File store actions |
| `src/stores/__tests__/tagStore.test.ts` | Tag store actions |
| `src/stores/__tests__/uiStore.test.ts` | UI store actions |

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `tailwind.config.ts`, `electron-builder.yml`, `index.html`, `.gitignore`

- [ ] **Step 1: Initialize git repo and package.json**

```bash
cd /Users/rafaelzago/dev/markdown-vault
git init
```

Create `package.json`:

```json
{
  "name": "markdown-vault",
  "version": "0.1.0",
  "private": true,
  "main": "dist-electron/main.js",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build && tsc -p tsconfig.node.json",
    "preview": "vite preview",
    "test": "vitest",
    "test:run": "vitest run",
    "package": "npm run build && electron-builder"
  }
}
```

- [ ] **Step 2: Install dependencies**

```bash
npm install react react-dom zustand date-fns markdown-it highlight.js fuse.js electron-store chokidar @codemirror/view @codemirror/state @codemirror/lang-markdown @codemirror/language-data @codemirror/commands @lezer/highlight uuid
npm install -D typescript @types/react @types/react-dom @types/markdown-it @types/uuid vite @vitejs/plugin-react electron electron-builder vite-plugin-electron vite-plugin-electron-renderer tailwindcss @tailwindcss/typography postcss autoprefixer vitest @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 3: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Create tsconfig.node.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "declaration": true,
    "outDir": "dist-electron",
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true
  },
  "include": ["electron"]
}
```

- [ ] **Step 5: Create vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        entry: 'electron/main.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: ['electron', 'electron-store', 'chokidar'],
            },
          },
        },
      },
      {
        entry: 'electron/preload.ts',
        onstart(args) {
          args.reload()
        },
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: ['electron'],
            },
          },
        },
      },
    ]),
    renderer(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

- [ ] **Step 6: Create tailwind.config.ts**

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          light: '#FAF8F5',
          dark: '#1C1C1E',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#2C2C2E',
        },
        'text-primary': {
          light: '#1A1A1A',
          dark: '#E8E6E3',
        },
        'text-secondary': {
          light: '#6B6B6B',
          dark: '#9A9A9A',
        },
        accent: '#C4654A',
        'accent-secondary': '#7A9E7E',
        border: {
          light: '#E8E4DF',
          dark: '#3A3A3C',
        },
        'sidebar-bg': {
          light: '#F3F0EB',
          dark: '#232325',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"Source Sans 3"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      transitionDuration: {
        '150': '150ms',
      },
      transitionTimingFunction: {
        'ease-out': 'ease-out',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}

export default config
```

- [ ] **Step 7: Create postcss.config.js**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

- [ ] **Step 8: Create index.html**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: file:;">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Source+Sans+3:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
    <title>Markdown Vault</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 9: Create electron-builder.yml**

```yaml
appId: com.markdownvault.app
productName: Markdown Vault
directories:
  output: release
mac:
  target:
    - dmg
  category: public.app-category.productivity
  icon: build/icon.icns
dmg:
  artifactName: "${productName}-${version}.${ext}"
```

- [ ] **Step 10: Create .gitignore**

```
node_modules/
dist/
dist-electron/
release/
.DS_Store
*.log
```

- [ ] **Step 11: Commit**

```bash
git add package.json tsconfig.json tsconfig.node.json vite.config.ts tailwind.config.ts postcss.config.js index.html electron-builder.yml .gitignore
git commit -m "feat: scaffold project with Electron + React + Vite + Tailwind"
```

---

## Task 2: Type Definitions

**Files:**
- Create: `src/types/index.ts`, `src/types/electron.d.ts`

- [ ] **Step 1: Create src/types/index.ts**

```typescript
export interface FileEntry {
  path: string
  name: string
  size: number
  created: number      // timestamp ms
  modified: number     // timestamp ms
  preview: string      // first 200 chars
  isDirectory: boolean
  children?: FileEntry[]
}

export interface TabInfo {
  path: string
  scrollPosition: number
}

export interface Tag {
  id: string
  name: string
  color: string
}

export interface TagStoreData {
  tags: Record<string, Tag>
  fileTags: Record<string, string[]>
}

export interface Settings {
  vaultPaths: string[]
  theme: 'light' | 'dark' | 'system'
  sidebarWidth: number
  defaultCaptureVault: string | null
}

export interface FileEvent {
  type: 'added' | 'changed' | 'removed'
  path: string
  entry?: FileEntry
}

export type SortField = 'name' | 'modified' | 'created' | 'size'
export type SortDirection = 'asc' | 'desc'
export type ActiveView = 'files' | 'dashboard' | 'settings'

export interface SearchResult {
  path: string
  name: string
  matchedLine: string
  lineNumber: number
  tags: string[]
  score: number
}
```

- [ ] **Step 2: Create src/types/electron.d.ts**

```typescript
import type { FileEntry, FileEvent, Settings, TagStoreData } from './index'

export interface ElectronAPI {
  scanVault(path: string): Promise<FileEntry[]>
  readFile(path: string): Promise<string>
  writeFile(path: string, content: string): Promise<void>
  renameFile(oldPath: string, newPath: string): Promise<void>
  createFile(folder: string, name: string, content: string): Promise<string>
  copyFileToVault(source: string, destFolder: string): Promise<string>
  trashFile(path: string): Promise<void>

  selectFolder(): Promise<string | null>
  selectSavePath(defaultName: string): Promise<string | null>

  watchVault(path: string): void
  unwatchVault(path: string): void
  onFileEvent(callback: (event: FileEvent) => void): () => void

  getSettings(): Promise<Settings>
  saveSettings(settings: Settings): Promise<void>
  getTags(): Promise<TagStoreData>
  saveTags(tags: TagStoreData): Promise<void>
  getFavorites(): Promise<string[]>
  saveFavorites(paths: string[]): Promise<void>
  getRecentlyOpened(): Promise<string[]>
  saveRecentlyOpened(paths: string[]): Promise<void>

  exportPDF(html: string, outputPath: string): Promise<void>

  readClipboard(): Promise<string>
  writeClipboardHTML(html: string): Promise<void>

  showItemInFolder(path: string): void

  openQuickCapture(): void
}

declare global {
  interface Window {
    api: ElectronAPI
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add src/types/
git commit -m "feat: add TypeScript type definitions for all shared interfaces"
```

---

## Task 3: Electron Store Module

**Files:**
- Create: `electron/store.ts`

- [ ] **Step 1: Create electron/store.ts**

```typescript
import Store from 'electron-store'
import type { Settings, TagStoreData } from '../src/types/index.js'

interface StoreSchema {
  settings: Settings
  tags: TagStoreData
  favorites: string[]
  recentlyOpened: string[]
}

const store = new Store<StoreSchema>({
  defaults: {
    settings: {
      vaultPaths: [],
      theme: 'system',
      sidebarWidth: 240,
      defaultCaptureVault: null,
    },
    tags: {
      tags: {},
      fileTags: {},
    },
    favorites: [],
    recentlyOpened: [],
  },
})

export function getSettings(): Settings {
  return store.get('settings')
}

export function saveSettings(settings: Settings): void {
  store.set('settings', settings)
}

export function getTags(): TagStoreData {
  return store.get('tags')
}

export function saveTags(tags: TagStoreData): void {
  store.set('tags', tags)
}

export function getFavorites(): string[] {
  return store.get('favorites')
}

export function saveFavorites(paths: string[]): void {
  store.set('favorites', paths)
}

export function getRecentlyOpened(): string[] {
  return store.get('recentlyOpened')
}

export function saveRecentlyOpened(paths: string[]): void {
  store.set('recentlyOpened', paths)
}

export default store
```

- [ ] **Step 2: Commit**

```bash
git add electron/store.ts
git commit -m "feat: add electron-store module with typed schema"
```

---

## Task 4: File System Module

**Files:**
- Create: `electron/fileSystem.ts`

- [ ] **Step 1: Create electron/fileSystem.ts**

```typescript
import { promises as fs } from 'fs'
import path from 'path'
import { shell } from 'electron'
import { watch, type FSWatcher } from 'chokidar'
import type { FileEntry, FileEvent } from '../src/types/index.js'

const watchers = new Map<string, FSWatcher>()
let fileEventCallback: ((event: FileEvent) => void) | null = null

export function setFileEventCallback(cb: (event: FileEvent) => void): void {
  fileEventCallback = cb
}

async function buildFileEntry(filePath: string): Promise<FileEntry> {
  const stat = await fs.stat(filePath)
  let preview = ''
  if (!stat.isDirectory()) {
    const content = await fs.readFile(filePath, 'utf-8')
    preview = content.slice(0, 200)
  }
  return {
    path: filePath,
    name: path.basename(filePath),
    size: stat.size,
    created: stat.birthtimeMs,
    modified: stat.mtimeMs,
    preview,
    isDirectory: stat.isDirectory(),
  }
}

export async function scanVault(vaultPath: string): Promise<FileEntry[]> {
  const entries: FileEntry[] = []

  async function scan(dirPath: string): Promise<FileEntry> {
    const dirEntry = await buildFileEntry(dirPath)
    const items = await fs.readdir(dirPath, { withFileTypes: true })
    const children: FileEntry[] = []

    for (const item of items) {
      if (item.name.startsWith('.')) continue
      const fullPath = path.join(dirPath, item.name)

      if (item.isDirectory()) {
        const childDir = await scan(fullPath)
        if (childDir.children && childDir.children.length > 0) {
          children.push(childDir)
        }
      } else if (item.name.endsWith('.md')) {
        const fileEntry = await buildFileEntry(fullPath)
        children.push(fileEntry)
        entries.push(fileEntry)
      }
    }

    dirEntry.children = children.sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1
      if (!a.isDirectory && b.isDirectory) return 1
      return a.name.localeCompare(b.name)
    })
    return dirEntry
  }

  const rootEntry = await scan(vaultPath)
  return [rootEntry]
}

export async function readFile(filePath: string): Promise<string> {
  return fs.readFile(filePath, 'utf-8')
}

export async function writeFile(filePath: string, content: string): Promise<void> {
  await fs.writeFile(filePath, content, 'utf-8')
}

export async function renameFile(oldPath: string, newPath: string): Promise<void> {
  await fs.rename(oldPath, newPath)
}

export async function createFile(folder: string, name: string, content: string): Promise<string> {
  const filePath = path.join(folder, name.endsWith('.md') ? name : `${name}.md`)
  await fs.writeFile(filePath, content, 'utf-8')
  return filePath
}

export async function copyFileToVault(source: string, destFolder: string): Promise<string> {
  const name = path.basename(source)
  const dest = path.join(destFolder, name)
  await fs.copyFile(source, dest)
  return dest
}

export async function trashFile(filePath: string): Promise<void> {
  await shell.trashItem(filePath)
}

export function showItemInFolder(filePath: string): void {
  shell.showItemInFolder(filePath)
}

export function watchVault(vaultPath: string): void {
  if (watchers.has(vaultPath)) return

  const watcher = watch(vaultPath, {
    ignored: /(^|[\/\\])\./,
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 300 },
  })

  watcher.on('add', async (filePath) => {
    if (!filePath.endsWith('.md')) return
    try {
      const entry = await buildFileEntry(filePath)
      fileEventCallback?.({ type: 'added', path: filePath, entry })
    } catch { /* file may have been removed already */ }
  })

  watcher.on('change', async (filePath) => {
    if (!filePath.endsWith('.md')) return
    try {
      const entry = await buildFileEntry(filePath)
      fileEventCallback?.({ type: 'changed', path: filePath, entry })
    } catch { /* ignore */ }
  })

  watcher.on('unlink', (filePath) => {
    if (!filePath.endsWith('.md')) return
    fileEventCallback?.({ type: 'removed', path: filePath })
  })

  watchers.set(vaultPath, watcher)
}

export function unwatchVault(vaultPath: string): void {
  const watcher = watchers.get(vaultPath)
  if (watcher) {
    watcher.close()
    watchers.delete(vaultPath)
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add electron/fileSystem.ts
git commit -m "feat: add file system module with scan, CRUD, and chokidar watching"
```

---

## Task 5: Electron Main Process + Preload

**Files:**
- Create: `electron/main.ts`, `electron/preload.ts`

- [ ] **Step 1: Create electron/main.ts**

```typescript
import { app, BrowserWindow, ipcMain, dialog, clipboard } from 'electron'
import path from 'path'
import {
  scanVault, readFile, writeFile, renameFile, createFile,
  copyFileToVault, trashFile, showItemInFolder,
  watchVault, unwatchVault, setFileEventCallback,
} from './fileSystem.js'
import {
  getSettings, saveSettings, getTags, saveTags,
  getFavorites, saveFavorites, getRecentlyOpened, saveRecentlyOpened,
} from './store.js'

let mainWindow: BrowserWindow | null = null
let quickCaptureWindow: BrowserWindow | null = null

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createQuickCaptureWindow(): void {
  if (quickCaptureWindow) {
    quickCaptureWindow.focus()
    return
  }

  quickCaptureWindow = new BrowserWindow({
    width: 400,
    height: 500,
    resizable: false,
    alwaysOnTop: true,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  const url = process.env.VITE_DEV_SERVER_URL
    ? `${process.env.VITE_DEV_SERVER_URL}#/quick-capture`
    : `file://${path.join(__dirname, '../dist/index.html')}#/quick-capture`

  quickCaptureWindow.loadURL(url)

  quickCaptureWindow.on('closed', () => {
    quickCaptureWindow = null
  })
}

// IPC: File operations
ipcMain.handle('scan-vault', (_, vaultPath: string) => scanVault(vaultPath))
ipcMain.handle('read-file', (_, filePath: string) => readFile(filePath))
ipcMain.handle('write-file', (_, filePath: string, content: string) => writeFile(filePath, content))
ipcMain.handle('rename-file', (_, oldPath: string, newPath: string) => renameFile(oldPath, newPath))
ipcMain.handle('create-file', (_, folder: string, name: string, content: string) => createFile(folder, name, content))
ipcMain.handle('copy-file-to-vault', (_, source: string, dest: string) => copyFileToVault(source, dest))
ipcMain.handle('trash-file', (_, filePath: string) => trashFile(filePath))

// IPC: Dialogs
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory', 'createDirectory'],
  })
  return result.canceled ? null : result.filePaths[0]
})

ipcMain.handle('select-save-path', async (_, defaultName: string) => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    defaultPath: defaultName,
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  })
  return result.canceled ? null : result.filePath
})

// IPC: Watchers
ipcMain.on('watch-vault', (_, vaultPath: string) => watchVault(vaultPath))
ipcMain.on('unwatch-vault', (_, vaultPath: string) => unwatchVault(vaultPath))

// Forward file events to renderer
setFileEventCallback((event) => {
  mainWindow?.webContents.send('file-event', event)
})

// IPC: Store
ipcMain.handle('get-settings', () => getSettings())
ipcMain.handle('save-settings', (_, settings) => saveSettings(settings))
ipcMain.handle('get-tags', () => getTags())
ipcMain.handle('save-tags', (_, tags) => saveTags(tags))
ipcMain.handle('get-favorites', () => getFavorites())
ipcMain.handle('save-favorites', (_, paths) => saveFavorites(paths))
ipcMain.handle('get-recently-opened', () => getRecentlyOpened())
ipcMain.handle('save-recently-opened', (_, paths) => saveRecentlyOpened(paths))

// IPC: Export
ipcMain.handle('export-pdf', async (_, html: string, outputPath: string) => {
  const win = new BrowserWindow({ show: false, webPreferences: { nodeIntegration: false, contextIsolation: true } })
  await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)
  const pdfBuffer = await win.webContents.printToPDF({})
  const { writeFile: fsWrite } = await import('fs/promises')
  await fsWrite(outputPath, pdfBuffer)
  win.close()
})

// IPC: Clipboard
ipcMain.handle('read-clipboard', () => clipboard.readText())
ipcMain.handle('write-clipboard-html', (_, html: string) => {
  clipboard.writeHTML(html)
})

// IPC: Shell
ipcMain.on('show-item-in-folder', (_, filePath: string) => showItemInFolder(filePath))

// IPC: Quick capture
ipcMain.on('open-quick-capture', () => createQuickCaptureWindow())

// App lifecycle
app.whenReady().then(createMainWindow)

app.on('window-all-closed', () => {
  app.quit()
})

app.on('activate', () => {
  if (!mainWindow) createMainWindow()
})
```

- [ ] **Step 2: Create electron/preload.ts**

```typescript
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  // File operations
  scanVault: (path: string) => ipcRenderer.invoke('scan-vault', path),
  readFile: (path: string) => ipcRenderer.invoke('read-file', path),
  writeFile: (path: string, content: string) => ipcRenderer.invoke('write-file', path, content),
  renameFile: (oldPath: string, newPath: string) => ipcRenderer.invoke('rename-file', oldPath, newPath),
  createFile: (folder: string, name: string, content: string) => ipcRenderer.invoke('create-file', folder, name, content),
  copyFileToVault: (source: string, dest: string) => ipcRenderer.invoke('copy-file-to-vault', source, dest),
  trashFile: (path: string) => ipcRenderer.invoke('trash-file', path),

  // Dialogs
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  selectSavePath: (defaultName: string) => ipcRenderer.invoke('select-save-path', defaultName),

  // Watchers
  watchVault: (path: string) => ipcRenderer.send('watch-vault', path),
  unwatchVault: (path: string) => ipcRenderer.send('unwatch-vault', path),
  onFileEvent: (callback: (event: unknown) => void) => {
    const handler = (_: unknown, event: unknown) => callback(event)
    ipcRenderer.on('file-event', handler)
    return () => ipcRenderer.removeListener('file-event', handler)
  },

  // Store
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings: unknown) => ipcRenderer.invoke('save-settings', settings),
  getTags: () => ipcRenderer.invoke('get-tags'),
  saveTags: (tags: unknown) => ipcRenderer.invoke('save-tags', tags),
  getFavorites: () => ipcRenderer.invoke('get-favorites'),
  saveFavorites: (paths: string[]) => ipcRenderer.invoke('save-favorites', paths),
  getRecentlyOpened: () => ipcRenderer.invoke('get-recently-opened'),
  saveRecentlyOpened: (paths: string[]) => ipcRenderer.invoke('save-recently-opened', paths),

  // Export
  exportPDF: (html: string, outputPath: string) => ipcRenderer.invoke('export-pdf', html, outputPath),

  // Clipboard
  readClipboard: () => ipcRenderer.invoke('read-clipboard'),
  writeClipboardHTML: (html: string) => ipcRenderer.invoke('write-clipboard-html', html),

  // Shell
  showItemInFolder: (path: string) => ipcRenderer.send('show-item-in-folder', path),

  // Quick capture
  openQuickCapture: () => ipcRenderer.send('open-quick-capture'),
})
```

- [ ] **Step 3: Verify Electron starts with a blank window**

```bash
npm run dev
```

Expected: Electron window opens showing a blank page (no React content yet). Close the window.

- [ ] **Step 4: Commit**

```bash
git add electron/main.ts electron/preload.ts
git commit -m "feat: add Electron main process with IPC handlers and preload bridge"
```

---

## Task 6: Utility Functions (TDD)

**Files:**
- Create: `src/utils/format.ts`, `src/utils/markdown.ts`, `src/utils/search.ts`
- Test: `src/utils/__tests__/format.test.ts`, `src/utils/__tests__/markdown.test.ts`, `src/utils/__tests__/search.test.ts`

- [ ] **Step 1: Create vitest config**

Add to `vite.config.ts` at the top level of the exported config (after `resolve`):

```typescript
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: [],
  },
```

- [ ] **Step 2: Write failing tests for format.ts**

Create `src/utils/__tests__/format.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { wordCount, readingTime, formatFileSize, formatRelativeDate } from '../format'

describe('wordCount', () => {
  it('counts words in plain text', () => {
    expect(wordCount('hello world foo bar')).toBe(4)
  })

  it('returns 0 for empty string', () => {
    expect(wordCount('')).toBe(0)
  })

  it('handles markdown syntax', () => {
    expect(wordCount('# Hello World\n\nThis is a **bold** paragraph.')).toBe(7)
  })
})

describe('readingTime', () => {
  it('returns 1 min for short text', () => {
    expect(readingTime(100)).toBe('1 min read')
  })

  it('calculates based on 200 wpm', () => {
    expect(readingTime(600)).toBe('3 min read')
  })
})

describe('formatFileSize', () => {
  it('formats bytes', () => {
    expect(formatFileSize(500)).toBe('500 B')
  })

  it('formats kilobytes', () => {
    expect(formatFileSize(1536)).toBe('1.5 KB')
  })

  it('formats megabytes', () => {
    expect(formatFileSize(2621440)).toBe('2.5 MB')
  })
})

describe('formatRelativeDate', () => {
  it('returns a string', () => {
    const result = formatRelativeDate(Date.now() - 3600000)
    expect(typeof result).toBe('string')
    expect(result.length).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 3: Run tests — should fail**

```bash
npx vitest run src/utils/__tests__/format.test.ts
```

Expected: FAIL — module `../format` not found.

- [ ] **Step 4: Implement format.ts**

Create `src/utils/format.ts`:

```typescript
import { formatDistanceToNow, format } from 'date-fns'

export function wordCount(text: string): number {
  const trimmed = text.trim()
  if (trimmed === '') return 0
  return trimmed.split(/\s+/).length
}

export function readingTime(words: number): string {
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} min read`
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatRelativeDate(timestamp: number): string {
  return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
}

export function formatDate(timestamp: number): string {
  return format(new Date(timestamp), 'MMM d, yyyy')
}
```

- [ ] **Step 5: Run tests — should pass**

```bash
npx vitest run src/utils/__tests__/format.test.ts
```

Expected: All tests PASS.

- [ ] **Step 6: Write failing tests for markdown.ts**

Create `src/utils/__tests__/markdown.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { renderMarkdown } from '../markdown'

describe('renderMarkdown', () => {
  it('renders headings', () => {
    const html = renderMarkdown('# Hello')
    expect(html).toContain('<h1>')
    expect(html).toContain('Hello')
  })

  it('renders code blocks with highlight', () => {
    const html = renderMarkdown('```js\nconst x = 1\n```')
    expect(html).toContain('<code')
    expect(html).toContain('const')
  })

  it('renders task lists', () => {
    const html = renderMarkdown('- [ ] Todo\n- [x] Done')
    expect(html).toContain('type="checkbox"')
  })

  it('renders tables', () => {
    const html = renderMarkdown('| A | B |\n|---|---|\n| 1 | 2 |')
    expect(html).toContain('<table>')
    expect(html).toContain('<td>')
  })

  it('handles empty input', () => {
    expect(renderMarkdown('')).toBe('')
  })
})
```

- [ ] **Step 7: Run tests — should fail**

```bash
npx vitest run src/utils/__tests__/markdown.test.ts
```

Expected: FAIL — module `../markdown` not found.

- [ ] **Step 8: Implement markdown.ts**

Create `src/utils/markdown.ts`:

```typescript
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  highlight(str: string, lang: string): string {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return `<pre class="hljs"><code>${hljs.highlight(str, { language: lang }).value}</code></pre>`
      } catch { /* fall through */ }
    }
    return `<pre class="hljs"><code>${md.utils.escapeHtml(str)}</code></pre>`
  },
})

// Enable task lists
md.enable('table')

export function renderMarkdown(source: string): string {
  if (!source) return ''
  return md.render(source)
}

export function renderInline(source: string): string {
  if (!source) return ''
  return md.renderInline(source)
}
```

- [ ] **Step 9: Run tests — should pass**

```bash
npx vitest run src/utils/__tests__/markdown.test.ts
```

Expected: All tests PASS.

- [ ] **Step 10: Write failing tests for search.ts**

Create `src/utils/__tests__/search.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { SearchIndex } from '../search'

describe('SearchIndex', () => {
  it('finds files by name', () => {
    const index = new SearchIndex()
    index.addEntries([
      { path: '/a/readme.md', name: 'readme.md', content: '' },
      { path: '/a/notes.md', name: 'notes.md', content: '' },
    ])
    const results = index.search('readme')
    expect(results.length).toBe(1)
    expect(results[0].path).toBe('/a/readme.md')
  })

  it('finds files by content', () => {
    const index = new SearchIndex()
    index.addEntries([
      { path: '/a/file.md', name: 'file.md', content: 'The quick brown fox jumps over the lazy dog' },
    ])
    const results = index.search('brown fox')
    expect(results.length).toBe(1)
  })

  it('returns empty for no match', () => {
    const index = new SearchIndex()
    index.addEntries([
      { path: '/a/file.md', name: 'file.md', content: 'hello world' },
    ])
    const results = index.search('zzzzzzz')
    expect(results.length).toBe(0)
  })

  it('updates an entry', () => {
    const index = new SearchIndex()
    index.addEntries([
      { path: '/a/file.md', name: 'file.md', content: 'old content' },
    ])
    index.updateEntry({ path: '/a/file.md', name: 'file.md', content: 'new special content' })
    const results = index.search('special')
    expect(results.length).toBe(1)
  })

  it('removes an entry', () => {
    const index = new SearchIndex()
    index.addEntries([
      { path: '/a/file.md', name: 'file.md', content: 'hello' },
    ])
    index.removeEntry('/a/file.md')
    const results = index.search('hello')
    expect(results.length).toBe(0)
  })
})
```

- [ ] **Step 11: Run tests — should fail**

```bash
npx vitest run src/utils/__tests__/search.test.ts
```

Expected: FAIL — module `../search` not found.

- [ ] **Step 12: Implement search.ts**

Create `src/utils/search.ts`:

```typescript
import Fuse from 'fuse.js'

export interface SearchEntry {
  path: string
  name: string
  content: string
}

export interface SearchHit {
  path: string
  name: string
  matchedLine: string
  score: number
}

export class SearchIndex {
  private entries: SearchEntry[] = []
  private fuse: Fuse<SearchEntry>

  constructor() {
    this.fuse = this.buildFuse([])
  }

  private buildFuse(entries: SearchEntry[]): Fuse<SearchEntry> {
    return new Fuse(entries, {
      keys: [
        { name: 'name', weight: 2 },
        { name: 'content', weight: 1 },
      ],
      includeScore: true,
      includeMatches: true,
      threshold: 0.4,
      ignoreLocation: true,
      minMatchCharLength: 2,
    })
  }

  addEntries(entries: SearchEntry[]): void {
    this.entries = [...this.entries, ...entries]
    this.fuse = this.buildFuse(this.entries)
  }

  updateEntry(entry: SearchEntry): void {
    const idx = this.entries.findIndex((e) => e.path === entry.path)
    if (idx >= 0) {
      this.entries[idx] = entry
    } else {
      this.entries.push(entry)
    }
    this.fuse = this.buildFuse(this.entries)
  }

  removeEntry(path: string): void {
    this.entries = this.entries.filter((e) => e.path !== path)
    this.fuse = this.buildFuse(this.entries)
  }

  search(query: string, limit = 20): SearchHit[] {
    if (!query.trim()) return []
    const results = this.fuse.search(query, { limit })
    return results.map((r) => {
      let matchedLine = ''
      if (r.matches) {
        for (const match of r.matches) {
          if (match.key === 'content' && match.value) {
            const idx = match.indices?.[0]?.[0] ?? 0
            const lineStart = match.value.lastIndexOf('\n', idx) + 1
            const lineEnd = match.value.indexOf('\n', idx)
            matchedLine = match.value.slice(lineStart, lineEnd === -1 ? undefined : lineEnd).trim()
            break
          }
        }
      }
      return {
        path: r.item.path,
        name: r.item.name,
        matchedLine,
        score: r.score ?? 1,
      }
    })
  }

  clear(): void {
    this.entries = []
    this.fuse = this.buildFuse([])
  }
}
```

- [ ] **Step 13: Run tests — should pass**

```bash
npx vitest run src/utils/__tests__/search.test.ts
```

Expected: All tests PASS.

- [ ] **Step 14: Commit**

```bash
git add src/utils/ src/utils/__tests__/
git commit -m "feat: add format, markdown, and search utilities with tests"
```

---

## Task 7: Zustand Stores

**Files:**
- Create: `src/stores/fileStore.ts`, `src/stores/tagStore.ts`, `src/stores/uiStore.ts`
- Test: `src/stores/__tests__/fileStore.test.ts`, `src/stores/__tests__/tagStore.test.ts`, `src/stores/__tests__/uiStore.test.ts`

- [ ] **Step 1: Write failing tests for uiStore**

Create `src/stores/__tests__/uiStore.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { useUIStore } from '../uiStore'

describe('uiStore', () => {
  beforeEach(() => {
    useUIStore.setState(useUIStore.getInitialState())
  })

  it('toggles sidebar visibility', () => {
    expect(useUIStore.getState().sidebarVisible).toBe(true)
    useUIStore.getState().toggleSidebar()
    expect(useUIStore.getState().sidebarVisible).toBe(false)
  })

  it('sets theme', () => {
    useUIStore.getState().setTheme('dark')
    expect(useUIStore.getState().theme).toBe('dark')
  })

  it('toggles edit mode', () => {
    expect(useUIStore.getState().editMode).toBe(false)
    useUIStore.getState().toggleEditMode()
    expect(useUIStore.getState().editMode).toBe(true)
  })

  it('sets sort field and direction', () => {
    useUIStore.getState().setSort('modified', 'desc')
    expect(useUIStore.getState().sortBy).toBe('modified')
    expect(useUIStore.getState().sortDirection).toBe('desc')
  })

  it('toggles search', () => {
    useUIStore.getState().setSearchOpen(true)
    expect(useUIStore.getState().searchOpen).toBe(true)
  })

  it('sets active view', () => {
    useUIStore.getState().setActiveView('dashboard')
    expect(useUIStore.getState().activeView).toBe('dashboard')
  })

  it('manages filter tags', () => {
    useUIStore.getState().toggleFilterTag('tag1')
    expect(useUIStore.getState().filterTags).toEqual(['tag1'])
    useUIStore.getState().toggleFilterTag('tag1')
    expect(useUIStore.getState().filterTags).toEqual([])
  })
})
```

- [ ] **Step 2: Run tests — should fail**

```bash
npx vitest run src/stores/__tests__/uiStore.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement uiStore.ts**

Create `src/stores/uiStore.ts`:

```typescript
import { create } from 'zustand'
import type { ActiveView, SortDirection, SortField } from '@/types'

interface UIState {
  sidebarVisible: boolean
  sidebarWidth: number
  theme: 'light' | 'dark' | 'system'
  activeView: ActiveView
  editMode: boolean
  searchOpen: boolean
  sortBy: SortField
  sortDirection: SortDirection
  filterTags: string[]
  filterFolder: string | null

  toggleSidebar: () => void
  setSidebarWidth: (width: number) => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  setActiveView: (view: ActiveView) => void
  toggleEditMode: () => void
  setSearchOpen: (open: boolean) => void
  setSort: (field: SortField, direction: SortDirection) => void
  toggleFilterTag: (tagId: string) => void
  setFilterFolder: (folder: string | null) => void
  clearFilters: () => void
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarVisible: true,
  sidebarWidth: 240,
  theme: 'system',
  activeView: 'files',
  editMode: false,
  searchOpen: false,
  sortBy: 'name',
  sortDirection: 'asc',
  filterTags: [],
  filterFolder: null,

  toggleSidebar: () => set((s) => ({ sidebarVisible: !s.sidebarVisible })),
  setSidebarWidth: (width) => set({ sidebarWidth: width }),
  setTheme: (theme) => set({ theme }),
  setActiveView: (view) => set({ activeView: view }),
  toggleEditMode: () => set((s) => ({ editMode: !s.editMode })),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setSort: (field, direction) => set({ sortBy: field, sortDirection: direction }),
  toggleFilterTag: (tagId) =>
    set((s) => ({
      filterTags: s.filterTags.includes(tagId)
        ? s.filterTags.filter((t) => t !== tagId)
        : [...s.filterTags, tagId],
    })),
  setFilterFolder: (folder) => set({ filterFolder: folder }),
  clearFilters: () => set({ filterTags: [], filterFolder: null }),
}))
```

- [ ] **Step 4: Run tests — should pass**

```bash
npx vitest run src/stores/__tests__/uiStore.test.ts
```

Expected: All tests PASS.

- [ ] **Step 5: Write failing tests for tagStore**

Create `src/stores/__tests__/tagStore.test.ts`:

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useTagStore } from '../tagStore'

// Mock window.api
vi.stubGlobal('window', {
  api: {
    saveTags: vi.fn(),
    saveFavorites: vi.fn(),
  },
})

describe('tagStore', () => {
  beforeEach(() => {
    useTagStore.setState(useTagStore.getInitialState())
  })

  it('creates a tag', () => {
    useTagStore.getState().createTag('research', '#C4654A')
    const tags = useTagStore.getState().tags
    const tagValues = Object.values(tags)
    expect(tagValues.length).toBe(1)
    expect(tagValues[0].name).toBe('research')
    expect(tagValues[0].color).toBe('#C4654A')
  })

  it('deletes a tag and removes it from fileTags', () => {
    useTagStore.getState().createTag('test', '#000')
    const tagId = Object.keys(useTagStore.getState().tags)[0]
    useTagStore.getState().tagFile('/file.md', tagId)
    useTagStore.getState().deleteTag(tagId)
    expect(useTagStore.getState().tags[tagId]).toBeUndefined()
    expect(useTagStore.getState().fileTags['/file.md'] ?? []).toEqual([])
  })

  it('tags and untags a file', () => {
    useTagStore.getState().createTag('test', '#000')
    const tagId = Object.keys(useTagStore.getState().tags)[0]
    useTagStore.getState().tagFile('/file.md', tagId)
    expect(useTagStore.getState().fileTags['/file.md']).toEqual([tagId])
    useTagStore.getState().untagFile('/file.md', tagId)
    expect(useTagStore.getState().fileTags['/file.md']).toEqual([])
  })

  it('bulk tags multiple files', () => {
    useTagStore.getState().createTag('bulk', '#000')
    const tagId = Object.keys(useTagStore.getState().tags)[0]
    useTagStore.getState().bulkTag(['/a.md', '/b.md'], tagId)
    expect(useTagStore.getState().fileTags['/a.md']).toEqual([tagId])
    expect(useTagStore.getState().fileTags['/b.md']).toEqual([tagId])
  })

  it('toggles favorites', () => {
    useTagStore.getState().toggleFavorite('/file.md')
    expect(useTagStore.getState().favorites.has('/file.md')).toBe(true)
    useTagStore.getState().toggleFavorite('/file.md')
    expect(useTagStore.getState().favorites.has('/file.md')).toBe(false)
  })

  it('renames and recolors a tag', () => {
    useTagStore.getState().createTag('old', '#000')
    const tagId = Object.keys(useTagStore.getState().tags)[0]
    useTagStore.getState().renameTag(tagId, 'new')
    expect(useTagStore.getState().tags[tagId].name).toBe('new')
    useTagStore.getState().recolorTag(tagId, '#FFF')
    expect(useTagStore.getState().tags[tagId].color).toBe('#FFF')
  })
})
```

- [ ] **Step 6: Run tests — should fail**

```bash
npx vitest run src/stores/__tests__/tagStore.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 7: Implement tagStore.ts**

Create `src/stores/tagStore.ts`:

```typescript
import { create } from 'zustand'
import { v4 as uuid } from 'uuid'
import type { Tag, TagStoreData } from '@/types'

interface TagState {
  tags: Record<string, Tag>
  fileTags: Record<string, string[]>
  favorites: Set<string>

  createTag: (name: string, color: string) => void
  deleteTag: (id: string) => void
  renameTag: (id: string, name: string) => void
  recolorTag: (id: string, color: string) => void
  tagFile: (path: string, tagId: string) => void
  untagFile: (path: string, tagId: string) => void
  bulkTag: (paths: string[], tagId: string) => void
  toggleFavorite: (path: string) => void
  hydrate: (data: TagStoreData, favorites: string[]) => void
}

function persistTags(state: TagState): void {
  window.api?.saveTags({ tags: state.tags, fileTags: state.fileTags })
}

function persistFavorites(state: TagState): void {
  window.api?.saveFavorites([...state.favorites])
}

export const useTagStore = create<TagState>()((set, get) => ({
  tags: {},
  fileTags: {},
  favorites: new Set<string>(),

  createTag: (name, color) => {
    const id = uuid()
    set((s) => ({ tags: { ...s.tags, [id]: { id, name, color } } }))
    persistTags(get())
  },

  deleteTag: (id) => {
    set((s) => {
      const { [id]: _, ...remainingTags } = s.tags
      const fileTags = { ...s.fileTags }
      for (const path of Object.keys(fileTags)) {
        fileTags[path] = fileTags[path].filter((t) => t !== id)
      }
      return { tags: remainingTags, fileTags }
    })
    persistTags(get())
  },

  renameTag: (id, name) => {
    set((s) => ({
      tags: { ...s.tags, [id]: { ...s.tags[id], name } },
    }))
    persistTags(get())
  },

  recolorTag: (id, color) => {
    set((s) => ({
      tags: { ...s.tags, [id]: { ...s.tags[id], color } },
    }))
    persistTags(get())
  },

  tagFile: (path, tagId) => {
    set((s) => {
      const current = s.fileTags[path] ?? []
      if (current.includes(tagId)) return s
      return { fileTags: { ...s.fileTags, [path]: [...current, tagId] } }
    })
    persistTags(get())
  },

  untagFile: (path, tagId) => {
    set((s) => ({
      fileTags: {
        ...s.fileTags,
        [path]: (s.fileTags[path] ?? []).filter((t) => t !== tagId),
      },
    }))
    persistTags(get())
  },

  bulkTag: (paths, tagId) => {
    set((s) => {
      const fileTags = { ...s.fileTags }
      for (const path of paths) {
        const current = fileTags[path] ?? []
        if (!current.includes(tagId)) {
          fileTags[path] = [...current, tagId]
        }
      }
      return { fileTags }
    })
    persistTags(get())
  },

  toggleFavorite: (path) => {
    set((s) => {
      const next = new Set(s.favorites)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      return { favorites: next }
    })
    persistFavorites(get())
  },

  hydrate: (data, favorites) => {
    set({
      tags: data.tags,
      fileTags: data.fileTags,
      favorites: new Set(favorites),
    })
  },
}))
```

- [ ] **Step 8: Run tests — should pass**

```bash
npx vitest run src/stores/__tests__/tagStore.test.ts
```

Expected: All tests PASS.

- [ ] **Step 9: Write failing tests for fileStore**

Create `src/stores/__tests__/fileStore.test.ts`:

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useFileStore } from '../fileStore'

vi.stubGlobal('window', {
  api: {
    scanVault: vi.fn().mockResolvedValue([]),
    readFile: vi.fn().mockResolvedValue('# Hello\n\nSome content'),
    writeFile: vi.fn().mockResolvedValue(undefined),
    watchVault: vi.fn(),
    unwatchVault: vi.fn(),
    saveSettings: vi.fn(),
    saveRecentlyOpened: vi.fn(),
  },
})

describe('fileStore', () => {
  beforeEach(() => {
    useFileStore.setState(useFileStore.getInitialState())
  })

  it('opens a file and adds to tabs', async () => {
    const file = { path: '/vault/test.md', name: 'test.md', size: 100, created: 1000, modified: 2000, preview: 'hello', isDirectory: false }
    useFileStore.setState({ files: new Map([[file.path, file]]) })

    await useFileStore.getState().openFile(file.path)

    expect(useFileStore.getState().activeTabPath).toBe(file.path)
    expect(useFileStore.getState().openTabs.length).toBe(1)
    expect(useFileStore.getState().openTabs[0].path).toBe(file.path)
    expect(useFileStore.getState().fileContents.has(file.path)).toBe(true)
  })

  it('closes a tab', async () => {
    const file = { path: '/vault/test.md', name: 'test.md', size: 100, created: 1000, modified: 2000, preview: 'hello', isDirectory: false }
    useFileStore.setState({ files: new Map([[file.path, file]]) })

    await useFileStore.getState().openFile(file.path)
    useFileStore.getState().closeTab(file.path)

    expect(useFileStore.getState().openTabs.length).toBe(0)
    expect(useFileStore.getState().activeTabPath).toBeNull()
  })

  it('switches between tabs', async () => {
    const file1 = { path: '/vault/a.md', name: 'a.md', size: 100, created: 1000, modified: 2000, preview: '', isDirectory: false }
    const file2 = { path: '/vault/b.md', name: 'b.md', size: 200, created: 1000, modified: 2000, preview: '', isDirectory: false }
    useFileStore.setState({ files: new Map([[file1.path, file1], [file2.path, file2]]) })

    await useFileStore.getState().openFile(file1.path)
    await useFileStore.getState().openFile(file2.path)
    expect(useFileStore.getState().activeTabPath).toBe(file2.path)

    useFileStore.getState().switchTab(file1.path)
    expect(useFileStore.getState().activeTabPath).toBe(file1.path)
  })

  it('handles file removed event', async () => {
    const file = { path: '/vault/test.md', name: 'test.md', size: 100, created: 1000, modified: 2000, preview: '', isDirectory: false }
    useFileStore.setState({ files: new Map([[file.path, file]]) })
    await useFileStore.getState().openFile(file.path)

    useFileStore.getState().handleFileEvent({ type: 'removed', path: file.path })

    expect(useFileStore.getState().files.has(file.path)).toBe(false)
    expect(useFileStore.getState().openTabs.length).toBe(0)
  })

  it('tracks recently opened (max 10)', async () => {
    const files = new Map<string, any>()
    for (let i = 0; i < 12; i++) {
      const f = { path: `/vault/${i}.md`, name: `${i}.md`, size: 100, created: 1000, modified: 2000, preview: '', isDirectory: false }
      files.set(f.path, f)
    }
    useFileStore.setState({ files })

    for (let i = 0; i < 12; i++) {
      await useFileStore.getState().openFile(`/vault/${i}.md`)
    }

    expect(useFileStore.getState().recentlyOpened.length).toBe(10)
  })
})
```

- [ ] **Step 10: Run tests — should fail**

```bash
npx vitest run src/stores/__tests__/fileStore.test.ts
```

Expected: FAIL — module not found.

- [ ] **Step 11: Implement fileStore.ts**

Create `src/stores/fileStore.ts`:

```typescript
import { create } from 'zustand'
import type { FileEntry, FileEvent, TabInfo } from '@/types'

interface FileState {
  vaultPaths: string[]
  files: Map<string, FileEntry>
  fileTree: FileEntry[]
  fileContents: Map<string, string>
  openTabs: TabInfo[]
  activeTabPath: string | null
  recentlyOpened: string[]
  recentlyAdded: string[]
  lastWriteTimestamp: Map<string, number>

  addVault: (path: string) => Promise<void>
  removeVault: (path: string) => void
  openFile: (path: string) => Promise<void>
  closeTab: (path: string) => void
  switchTab: (path: string) => void
  reorderTab: (fromIndex: number, toIndex: number) => void
  renameFile: (oldPath: string, newName: string) => Promise<void>
  saveFile: (path: string, content: string) => Promise<void>
  createFile: (folder: string, name: string, content: string) => Promise<void>
  handleFileEvent: (event: FileEvent) => void
  hydrateFromScan: (vaultPaths: string[], treeResults: FileEntry[][], recentlyOpened: string[]) => void
}

function addToRecent(list: string[], path: string, max = 10): string[] {
  const filtered = list.filter((p) => p !== path)
  return [path, ...filtered].slice(0, max)
}

export const useFileStore = create<FileState>()((set, get) => ({
  vaultPaths: [],
  files: new Map(),
  fileTree: [],
  fileContents: new Map(),
  openTabs: [],
  activeTabPath: null,
  recentlyOpened: [],
  recentlyAdded: [],
  lastWriteTimestamp: new Map(),

  addVault: async (path) => {
    const tree = await window.api.scanVault(path)
    window.api.watchVault(path)
    set((s) => {
      const newFiles = new Map(s.files)
      const flattenTree = (entries: FileEntry[]) => {
        for (const entry of entries) {
          if (!entry.isDirectory) newFiles.set(entry.path, entry)
          if (entry.children) flattenTree(entry.children)
        }
      }
      flattenTree(tree)
      return {
        vaultPaths: [...s.vaultPaths, path],
        files: newFiles,
        fileTree: [...s.fileTree, ...tree],
      }
    })
  },

  removeVault: (path) => {
    window.api.unwatchVault(path)
    set((s) => {
      const newFiles = new Map(s.files)
      for (const [filePath] of newFiles) {
        if (filePath.startsWith(path)) newFiles.delete(filePath)
      }
      return {
        vaultPaths: s.vaultPaths.filter((v) => v !== path),
        files: newFiles,
        fileTree: s.fileTree.filter((t) => t.path !== path),
        openTabs: s.openTabs.filter((t) => !t.path.startsWith(path)),
        activeTabPath: s.activeTabPath?.startsWith(path) ? null : s.activeTabPath,
      }
    })
  },

  openFile: async (path) => {
    const state = get()
    let content = state.fileContents.get(path)
    if (content === undefined) {
      content = await window.api.readFile(path)
      set((s) => {
        const newContents = new Map(s.fileContents)
        newContents.set(path, content!)
        return { fileContents: newContents }
      })
    }

    set((s) => {
      const alreadyOpen = s.openTabs.some((t) => t.path === path)
      const openTabs = alreadyOpen
        ? s.openTabs
        : [...s.openTabs, { path, scrollPosition: 0 }]
      const recentlyOpened = addToRecent(s.recentlyOpened, path)
      window.api.saveRecentlyOpened(recentlyOpened)
      return { openTabs, activeTabPath: path, recentlyOpened }
    })
  },

  closeTab: (path) => {
    set((s) => {
      const idx = s.openTabs.findIndex((t) => t.path === path)
      const openTabs = s.openTabs.filter((t) => t.path !== path)
      let activeTabPath = s.activeTabPath
      if (activeTabPath === path) {
        if (openTabs.length === 0) {
          activeTabPath = null
        } else {
          activeTabPath = openTabs[Math.min(idx, openTabs.length - 1)].path
        }
      }
      const newContents = new Map(s.fileContents)
      newContents.delete(path)
      return { openTabs, activeTabPath, fileContents: newContents }
    })
  },

  switchTab: (path) => set({ activeTabPath: path }),

  reorderTab: (fromIndex, toIndex) => {
    set((s) => {
      const tabs = [...s.openTabs]
      const [moved] = tabs.splice(fromIndex, 1)
      tabs.splice(toIndex, 0, moved)
      return { openTabs: tabs }
    })
  },

  renameFile: async (oldPath, newName) => {
    const dir = oldPath.substring(0, oldPath.lastIndexOf('/'))
    const newPath = `${dir}/${newName.endsWith('.md') ? newName : newName + '.md'}`
    await window.api.renameFile(oldPath, newPath)
    set((s) => {
      const newFiles = new Map(s.files)
      const entry = newFiles.get(oldPath)
      if (entry) {
        newFiles.delete(oldPath)
        newFiles.set(newPath, { ...entry, path: newPath, name: newName.endsWith('.md') ? newName : newName + '.md' })
      }
      const newContents = new Map(s.fileContents)
      const content = newContents.get(oldPath)
      if (content !== undefined) {
        newContents.delete(oldPath)
        newContents.set(newPath, content)
      }
      return {
        files: newFiles,
        fileContents: newContents,
        openTabs: s.openTabs.map((t) => t.path === oldPath ? { ...t, path: newPath } : t),
        activeTabPath: s.activeTabPath === oldPath ? newPath : s.activeTabPath,
      }
    })
  },

  saveFile: async (path, content) => {
    set((s) => {
      const newContents = new Map(s.fileContents)
      newContents.set(path, content)
      const timestamps = new Map(s.lastWriteTimestamp)
      timestamps.set(path, Date.now())
      return { fileContents: newContents, lastWriteTimestamp: timestamps }
    })
    await window.api.writeFile(path, content)
  },

  createFile: async (folder, name, content) => {
    const newPath = await window.api.createFile(folder, name, content)
    // The chokidar watcher will pick up the new file via handleFileEvent
    // But we can also open it immediately
    const entry: FileEntry = {
      path: newPath,
      name: name.endsWith('.md') ? name : `${name}.md`,
      size: content.length,
      created: Date.now(),
      modified: Date.now(),
      preview: content.slice(0, 200),
      isDirectory: false,
    }
    set((s) => {
      const newFiles = new Map(s.files)
      newFiles.set(newPath, entry)
      return { files: newFiles }
    })
    await get().openFile(newPath)
  },

  handleFileEvent: (event) => {
    set((s) => {
      const newFiles = new Map(s.files)
      if (event.type === 'added' && event.entry) {
        newFiles.set(event.path, event.entry)
        return {
          files: newFiles,
          recentlyAdded: addToRecent(s.recentlyAdded, event.path),
        }
      }
      if (event.type === 'changed' && event.entry) {
        // Skip if this was our own write (within 2 seconds)
        const lastWrite = s.lastWriteTimestamp.get(event.path)
        if (lastWrite && Date.now() - lastWrite < 2000) return s
        newFiles.set(event.path, event.entry)
        return { files: newFiles }
      }
      if (event.type === 'removed') {
        newFiles.delete(event.path)
        const newContents = new Map(s.fileContents)
        newContents.delete(event.path)
        return {
          files: newFiles,
          fileContents: newContents,
          openTabs: s.openTabs.filter((t) => t.path !== event.path),
          activeTabPath: s.activeTabPath === event.path ? (s.openTabs.length > 1 ? s.openTabs.find((t) => t.path !== event.path)?.path ?? null : null) : s.activeTabPath,
        }
      }
      return s
    })
  },

  hydrateFromScan: (vaultPaths, treeResults, recentlyOpened) => {
    const files = new Map<string, FileEntry>()
    const fileTree: FileEntry[] = []
    const recentlyAdded: string[] = []

    for (const trees of treeResults) {
      fileTree.push(...trees)
      const flatten = (entries: FileEntry[]) => {
        for (const entry of entries) {
          if (!entry.isDirectory) {
            files.set(entry.path, entry)
            recentlyAdded.push(entry.path)
          }
          if (entry.children) flatten(entry.children)
        }
      }
      flatten(trees)
    }

    // Sort recently added by creation date, newest first
    recentlyAdded.sort((a, b) => (files.get(b)?.created ?? 0) - (files.get(a)?.created ?? 0))

    set({
      vaultPaths,
      files,
      fileTree,
      recentlyOpened: recentlyOpened.filter((p) => files.has(p)),
      recentlyAdded: recentlyAdded.slice(0, 10),
    })
  },
}))
```

- [ ] **Step 12: Run tests — should pass**

```bash
npx vitest run src/stores/__tests__/fileStore.test.ts
```

Expected: All tests PASS.

- [ ] **Step 13: Commit**

```bash
git add src/stores/
git commit -m "feat: add Zustand stores for files, tags, and UI state with tests"
```

---

## Task 8: Global Styles & Markdown CSS

**Files:**
- Create: `src/styles/globals.css`, `src/styles/markdown.css`

- [ ] **Step 1: Create src/styles/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg: #FAF8F5;
  --surface: #FFFFFF;
  --text-primary: #1A1A1A;
  --text-secondary: #6B6B6B;
  --accent: #C4654A;
  --accent-secondary: #7A9E7E;
  --border: #E8E4DF;
  --sidebar-bg: #F3F0EB;
}

.dark {
  --bg: #1C1C1E;
  --surface: #2C2C2E;
  --text-primary: #E8E6E3;
  --text-secondary: #9A9A9A;
  --accent: #C4654A;
  --accent-secondary: #7A9E7E;
  --border: #3A3A3C;
  --sidebar-bg: #232325;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #root {
  height: 100%;
  overflow: hidden;
}

body {
  font-family: 'Source Sans 3', sans-serif;
  background: var(--bg);
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: var(--text-secondary);
  border-radius: 3px;
  opacity: 0.5;
}

::-webkit-scrollbar-thumb:hover {
  opacity: 1;
}

/* Drag region for custom title bar */
.drag-region {
  -webkit-app-region: drag;
}

.no-drag {
  -webkit-app-region: no-drag;
}
```

- [ ] **Step 2: Create src/styles/markdown.css**

```css
.markdown-body {
  font-family: 'Source Sans 3', sans-serif;
  font-size: 16px;
  line-height: 1.75;
  color: var(--text-primary);
  max-width: 780px;
  margin: 0 auto;
  padding: 2rem;
}

.markdown-body h1,
.markdown-body h2,
.markdown-body h3,
.markdown-body h4,
.markdown-body h5,
.markdown-body h6 {
  font-family: 'Playfair Display', serif;
  font-weight: 600;
  margin-top: 1.5em;
  margin-bottom: 0.5em;
  line-height: 1.3;
}

.markdown-body h1 { font-size: 2rem; }
.markdown-body h2 { font-size: 1.5rem; }
.markdown-body h3 { font-size: 1.25rem; }

.markdown-body p {
  margin-bottom: 1em;
}

.markdown-body a {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.markdown-body a:hover {
  opacity: 0.8;
}

.markdown-body code {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.875em;
  background: var(--sidebar-bg);
  padding: 0.15em 0.4em;
  border-radius: 4px;
}

.markdown-body pre {
  background: var(--sidebar-bg);
  border-radius: 8px;
  padding: 1rem;
  overflow-x: auto;
  margin-bottom: 1em;
}

.markdown-body pre code {
  background: none;
  padding: 0;
  font-size: 0.85em;
  line-height: 1.6;
}

.markdown-body blockquote {
  border-left: 3px solid var(--accent);
  padding-left: 1em;
  margin-left: 0;
  margin-bottom: 1em;
  color: var(--text-secondary);
}

.markdown-body table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1em;
}

.markdown-body th,
.markdown-body td {
  border: 1px solid var(--border);
  padding: 0.5em 0.75em;
  text-align: left;
}

.markdown-body th {
  background: var(--sidebar-bg);
  font-weight: 600;
}

.markdown-body img {
  max-width: 100%;
  border-radius: 8px;
  margin: 1em 0;
}

.markdown-body ul,
.markdown-body ol {
  padding-left: 1.5em;
  margin-bottom: 1em;
}

.markdown-body li {
  margin-bottom: 0.25em;
}

.markdown-body input[type="checkbox"] {
  margin-right: 0.5em;
  accent-color: var(--accent);
}

.markdown-body hr {
  border: none;
  border-top: 1px solid var(--border);
  margin: 2em 0;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/styles/
git commit -m "feat: add global CSS with design tokens and markdown typography styles"
```

---

## Task 9: React Entry, App Shell, Layout

**Files:**
- Create: `src/main.tsx`, `src/App.tsx`, `src/components/Layout/MainLayout.tsx`, `src/components/Layout/TitleBar.tsx`

- [ ] **Step 1: Create src/main.tsx**

```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'
import './styles/markdown.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

- [ ] **Step 2: Create src/App.tsx**

```typescript
import { useEffect } from 'react'
import { MainLayout } from './components/Layout/MainLayout'
import { useFileStore } from './stores/fileStore'
import { useTagStore } from './stores/tagStore'
import { useUIStore } from './stores/uiStore'
import { useKeyboard } from './hooks/useKeyboard'

export default function App() {
  const theme = useUIStore((s) => s.theme)

  // Startup hydration
  useEffect(() => {
    async function hydrate() {
      const settings = await window.api.getSettings()
      const tagData = await window.api.getTags()
      const favorites = await window.api.getFavorites()
      const recentlyOpened = await window.api.getRecentlyOpened()

      useUIStore.getState().setTheme(settings.theme)
      useUIStore.getState().setSidebarWidth(settings.sidebarWidth)
      useTagStore.getState().hydrate(tagData, favorites)

      // Scan all vaults
      const treeResults = await Promise.all(
        settings.vaultPaths.map((p) => window.api.scanVault(p)),
      )

      useFileStore.getState().hydrateFromScan(settings.vaultPaths, treeResults, recentlyOpened)

      // Start watchers
      for (const vaultPath of settings.vaultPaths) {
        window.api.watchVault(vaultPath)
      }

      // Listen for file events
      window.api.onFileEvent((event) => {
        useFileStore.getState().handleFileEvent(event as any)
      })
    }

    hydrate()
  }, [])

  // Apply theme class
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      root.classList.toggle('dark', prefersDark)
    } else {
      root.classList.toggle('dark', theme === 'dark')
    }
  }, [theme])

  useKeyboard()

  // Check if this is the quick capture window
  const isQuickCapture = window.location.hash === '#/quick-capture'
  if (isQuickCapture) {
    // Will be implemented in Task 19
    return <div>Quick Capture</div>
  }

  return <MainLayout />
}
```

- [ ] **Step 3: Create src/components/Layout/TitleBar.tsx**

```typescript
export function TitleBar() {
  return (
    <div className="drag-region h-11 flex items-center justify-center shrink-0 border-b border-[var(--border)]" style={{ paddingLeft: 78 }}>
      <span className="font-display text-sm font-semibold tracking-wide text-[var(--text-secondary)]">
        Markdown Vault
      </span>
    </div>
  )
}
```

- [ ] **Step 4: Create src/components/Layout/MainLayout.tsx**

```typescript
import { useUIStore } from '@/stores/uiStore'
import { TitleBar } from './TitleBar'
import { Sidebar } from '../Sidebar/Sidebar'
import { ContentArea } from '../ContentArea/ContentArea'

export function MainLayout() {
  const sidebarVisible = useUIStore((s) => s.sidebarVisible)
  const sidebarWidth = useUIStore((s) => s.sidebarWidth)

  return (
    <div className="h-screen flex flex-col bg-[var(--bg)]">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        {sidebarVisible && <Sidebar width={sidebarWidth} />}
        <ContentArea />
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Create placeholder components so the app compiles**

Create `src/components/Sidebar/Sidebar.tsx`:

```typescript
export function Sidebar({ width }: { width: number }) {
  return (
    <div
      className="h-full bg-[var(--sidebar-bg)] border-r border-[var(--border)] flex flex-col shrink-0 overflow-hidden"
      style={{ width }}
    >
      <div className="p-4 text-sm text-[var(--text-secondary)]">
        No vault folders added yet
      </div>
    </div>
  )
}
```

Create `src/components/ContentArea/ContentArea.tsx`:

```typescript
import { useFileStore } from '@/stores/fileStore'

export function ContentArea() {
  const activeTabPath = useFileStore((s) => s.activeTabPath)

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
      {!activeTabPath && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="font-display text-2xl text-[var(--text-secondary)] mb-2">
              Welcome to Markdown Vault
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Open a file from the sidebar or add a vault folder to get started
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
```

Create `src/hooks/useKeyboard.ts`:

```typescript
import { useEffect } from 'react'
import { useUIStore } from '@/stores/uiStore'

export function useKeyboard() {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const meta = e.metaKey || e.ctrlKey

      if (meta && e.key === 'k') {
        e.preventDefault()
        useUIStore.getState().setSearchOpen(true)
      }
      if (meta && e.key === 'b') {
        e.preventDefault()
        useUIStore.getState().toggleSidebar()
      }
      if (meta && e.key === 'e') {
        e.preventDefault()
        useUIStore.getState().toggleEditMode()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
```

- [ ] **Step 6: Verify the app starts and shows the layout**

```bash
npm run dev
```

Expected: Electron window opens showing title bar "Markdown Vault", an empty sidebar, and welcome message in the content area.

- [ ] **Step 7: Commit**

```bash
git add src/main.tsx src/App.tsx src/components/ src/hooks/
git commit -m "feat: add React entry, app shell, main layout with title bar and sidebar placeholder"
```

---

## Task 10: Sidebar with Resize, QuickAccess, Nav, ThemeToggle

**Files:**
- Create: `src/components/Sidebar/QuickAccess.tsx`, `src/components/Sidebar/SidebarNav.tsx`, `src/components/Sidebar/ThemeToggle.tsx`
- Modify: `src/components/Sidebar/Sidebar.tsx`

- [ ] **Step 1: Update Sidebar.tsx with resize handle and full structure**

Replace `src/components/Sidebar/Sidebar.tsx`:

```typescript
import { useCallback, useRef } from 'react'
import { useUIStore } from '@/stores/uiStore'
import { QuickAccess } from './QuickAccess'
import { SidebarNav } from './SidebarNav'
import { ThemeToggle } from './ThemeToggle'
import { FileTree } from '../FileTree/FileTree'

export function Sidebar({ width }: { width: number }) {
  const setSidebarWidth = useUIStore((s) => s.setSidebarWidth)
  const activeView = useUIStore((s) => s.activeView)
  const isDragging = useRef(false)

  const onMouseDown = useCallback(() => {
    isDragging.current = true
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return
      const newWidth = Math.max(180, Math.min(480, e.clientX))
      setSidebarWidth(newWidth)
    }
    const onMouseUp = () => {
      isDragging.current = false
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }, [setSidebarWidth])

  return (
    <div className="relative h-full flex shrink-0" style={{ width }}>
      <div className="flex-1 flex flex-col overflow-hidden bg-[var(--sidebar-bg)]">
        <SidebarNav />
        <div className="flex-1 overflow-y-auto">
          {activeView === 'files' && (
            <>
              <QuickAccess />
              <FileTree />
            </>
          )}
          {activeView === 'dashboard' && (
            <div className="p-4 text-sm text-[var(--text-secondary)]">Dashboard</div>
          )}
          {activeView === 'settings' && (
            <div className="p-4 text-sm text-[var(--text-secondary)]">Settings</div>
          )}
        </div>
        <ThemeToggle />
      </div>
      {/* Resize handle */}
      <div
        className="absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-[var(--accent)] transition-colors z-10"
        onMouseDown={onMouseDown}
      />
    </div>
  )
}
```

- [ ] **Step 2: Create QuickAccess.tsx**

```typescript
import { useFileStore } from '@/stores/fileStore'
import { useTagStore } from '@/stores/tagStore'
import { useState } from 'react'

type Section = 'favorites' | 'recentlyOpened' | 'recentlyAdded'

export function QuickAccess() {
  const [expanded, setExpanded] = useState<Record<Section, boolean>>({
    favorites: true,
    recentlyOpened: true,
    recentlyAdded: false,
  })

  const favorites = useTagStore((s) => s.favorites)
  const recentlyOpened = useFileStore((s) => s.recentlyOpened)
  const recentlyAdded = useFileStore((s) => s.recentlyAdded)
  const files = useFileStore((s) => s.files)
  const openFile = useFileStore((s) => s.openFile)

  const toggle = (section: Section) =>
    setExpanded((s) => ({ ...s, [section]: !s[section] }))

  const renderFileList = (paths: string[] | Set<string>) => {
    const list = paths instanceof Set ? [...paths] : paths
    if (list.length === 0) {
      return <p className="px-4 py-1 text-xs text-[var(--text-secondary)]">None yet</p>
    }
    return list.map((p) => {
      const file = files.get(p)
      if (!file) return null
      return (
        <button
          key={p}
          onClick={() => openFile(p)}
          className="w-full text-left px-4 py-1 text-sm truncate hover:bg-[var(--border)] transition-colors"
          title={file.name}
        >
          {file.name}
        </button>
      )
    })
  }

  return (
    <div className="border-b border-[var(--border)]">
      {(['favorites', 'recentlyOpened', 'recentlyAdded'] as Section[]).map((section) => (
        <div key={section}>
          <button
            onClick={() => toggle(section)}
            className="w-full flex items-center gap-1 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <span className="transition-transform" style={{ transform: expanded[section] ? 'rotate(90deg)' : 'rotate(0deg)' }}>
              &#9654;
            </span>
            {section === 'recentlyOpened' ? 'Recently Opened' : section === 'recentlyAdded' ? 'Recently Added' : 'Favorites'}
          </button>
          {expanded[section] && (
            <div className="pb-1">
              {section === 'favorites' && renderFileList(favorites)}
              {section === 'recentlyOpened' && renderFileList(recentlyOpened)}
              {section === 'recentlyAdded' && renderFileList(recentlyAdded)}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Create SidebarNav.tsx**

```typescript
import { useUIStore } from '@/stores/uiStore'
import type { ActiveView } from '@/types'

const navItems: { view: ActiveView; label: string }[] = [
  { view: 'files', label: 'Files' },
  { view: 'dashboard', label: 'Dashboard' },
  { view: 'settings', label: 'Settings' },
]

export function SidebarNav() {
  const activeView = useUIStore((s) => s.activeView)
  const setActiveView = useUIStore((s) => s.setActiveView)

  return (
    <div className="flex border-b border-[var(--border)]">
      {navItems.map(({ view, label }) => (
        <button
          key={view}
          onClick={() => setActiveView(view)}
          className={`flex-1 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
            activeView === view
              ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: Create ThemeToggle.tsx**

```typescript
import { useUIStore } from '@/stores/uiStore'

export function ThemeToggle() {
  const theme = useUIStore((s) => s.theme)
  const setTheme = useUIStore((s) => s.setTheme)

  const cycle = () => {
    const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light'
    setTheme(next)
    window.api.getSettings().then((s) => {
      window.api.saveSettings({ ...s, theme: next })
    })
  }

  const icon = theme === 'dark' ? '\u{1F319}' : theme === 'light' ? '\u2600\uFE0F' : '\u{1F4BB}'
  const label = theme === 'dark' ? 'Dark' : theme === 'light' ? 'Light' : 'System'

  return (
    <button
      onClick={cycle}
      className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-t border-[var(--border)] transition-colors"
    >
      <span>{icon}</span>
      <span>{label}</span>
    </button>
  )
}
```

- [ ] **Step 5: Create placeholder FileTree**

Create `src/components/FileTree/FileTree.tsx`:

```typescript
import { useMemo } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useUIStore } from '@/stores/uiStore'
import { useTagStore } from '@/stores/tagStore'
import { FileTreeNode } from './FileTreeNode'
import type { FileEntry, SortField, SortDirection } from '@/types'

function sortEntries(entries: FileEntry[], sortBy: SortField, sortDirection: SortDirection): FileEntry[] {
  return [...entries].sort((a, b) => {
    // Directories always first
    if (a.isDirectory && !b.isDirectory) return -1
    if (!a.isDirectory && b.isDirectory) return 1

    let cmp = 0
    switch (sortBy) {
      case 'name': cmp = a.name.localeCompare(b.name); break
      case 'modified': cmp = a.modified - b.modified; break
      case 'created': cmp = a.created - b.created; break
      case 'size': cmp = a.size - b.size; break
    }
    return sortDirection === 'asc' ? cmp : -cmp
  }).map((e) =>
    e.isDirectory && e.children
      ? { ...e, children: sortEntries(e.children, sortBy, sortDirection) }
      : e
  )
}

function filterTree(entries: FileEntry[], filterTags: string[], filterFolder: string | null, fileTags: Record<string, string[]>): FileEntry[] {
  return entries.map((entry) => {
    if (entry.isDirectory) {
      const filtered = filterTree(entry.children ?? [], filterTags, filterFolder, fileTags)
      if (filtered.length === 0) return null
      return { ...entry, children: filtered }
    }
    if (filterFolder && !entry.path.startsWith(filterFolder)) return null
    if (filterTags.length > 0) {
      const tags = fileTags[entry.path] ?? []
      if (!filterTags.some((t) => tags.includes(t))) return null
    }
    return entry
  }).filter(Boolean) as FileEntry[]
}

export function FileTree() {
  const fileTree = useFileStore((s) => s.fileTree)
  const vaultPaths = useFileStore((s) => s.vaultPaths)
  const sortBy = useUIStore((s) => s.sortBy)
  const sortDirection = useUIStore((s) => s.sortDirection)
  const filterTags = useUIStore((s) => s.filterTags)
  const filterFolder = useUIStore((s) => s.filterFolder)
  const fileTags = useTagStore((s) => s.fileTags)
  const setSort = useUIStore((s) => s.setSort)

  const processedTree = useMemo(() => {
    let tree = fileTree
    if (filterTags.length > 0 || filterFolder) {
      tree = filterTree(tree, filterTags, filterFolder, fileTags)
    }
    return sortEntries(tree, sortBy, sortDirection)
  }, [fileTree, sortBy, sortDirection, filterTags, filterFolder, fileTags])

  if (vaultPaths.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-[var(--text-secondary)] mb-3">
          No vault folders added yet
        </p>
        <button
          onClick={async () => {
            const path = await window.api.selectFolder()
            if (path) {
              await useFileStore.getState().addVault(path)
              const settings = await window.api.getSettings()
              await window.api.saveSettings({
                ...settings,
                vaultPaths: [...settings.vaultPaths, path],
              })
            }
          }}
          className="px-3 py-1.5 text-sm bg-[var(--accent)] text-white rounded-md hover:opacity-90 transition-opacity"
        >
          Add Vault Folder
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-1 px-3 py-1.5 border-b border-[var(--border)]">
        <select
          value={sortBy}
          onChange={(e) => setSort(e.target.value as SortField, sortDirection)}
          className="text-xs bg-transparent text-[var(--text-secondary)] outline-none cursor-pointer"
        >
          <option value="name">Name</option>
          <option value="modified">Modified</option>
          <option value="created">Created</option>
          <option value="size">Size</option>
        </select>
        <button
          onClick={() => setSort(sortBy, sortDirection === 'asc' ? 'desc' : 'asc')}
          className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          {sortDirection === 'asc' ? '\u2191' : '\u2193'}
        </button>
      </div>
      <div className="py-1">
        {processedTree.map((root) => (
          <FileTreeNode key={root.path} entry={root} depth={0} />
        ))}
      </div>
    </div>
  )
}
```

Create `src/components/FileTree/FileTreeNode.tsx`:

```typescript
import { useState } from 'react'
import { useFileStore } from '@/stores/fileStore'
import { useTagStore } from '@/stores/tagStore'
import type { FileEntry } from '@/types'

interface Props {
  entry: FileEntry
  depth: number
}

export function FileTreeNode({ entry, depth }: Props) {
  const [expanded, setExpanded] = useState(true)
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const openFile = useFileStore((s) => s.openFile)
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)

  const isActive = activeTabPath === entry.path
  const entryTags = (fileTags[entry.path] ?? []).map((id) => tags[id]).filter(Boolean)

  if (entry.isDirectory) {
    return (
      <div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center gap-1 px-2 py-1 text-sm hover:bg-[var(--border)] transition-colors"
          style={{ paddingLeft: depth * 12 + 8 }}
        >
          <span className="text-xs transition-transform" style={{ transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)' }}>
            &#9654;
          </span>
          <span className="truncate font-medium">{entry.name}</span>
        </button>
        {expanded && entry.children?.map((child) => (
          <FileTreeNode key={child.path} entry={child} depth={depth + 1} />
        ))}
      </div>
    )
  }

  return (
    <button
      onClick={() => openFile(entry.path)}
      className={`w-full flex items-center gap-1.5 px-2 py-1 text-sm transition-colors ${
        isActive
          ? 'bg-[var(--surface)] border-l-[3px] border-l-[var(--accent)]'
          : 'hover:bg-[var(--border)]'
      }`}
      style={{ paddingLeft: depth * 12 + (isActive ? 5 : 8) }}
      title={entry.preview}
    >
      <span className="truncate">{entry.name.replace(/\.md$/, '')}</span>
      {entryTags.length > 0 && (
        <span className="flex gap-0.5 shrink-0">
          {entryTags.map((tag) => (
            <span key={tag.id} className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color }} />
          ))}
        </span>
      )}
    </button>
  )
}
```

- [ ] **Step 6: Verify sidebar renders with add vault button**

```bash
npm run dev
```

Expected: Sidebar shows navigation tabs, quick access sections, "No vault folders added yet" with Add Vault Folder button. Resize handle works.

- [ ] **Step 7: Commit**

```bash
git add src/components/Sidebar/ src/components/FileTree/
git commit -m "feat: add sidebar with resize, quick access, nav, theme toggle, and file tree"
```

---

## Task 11: TabBar & FileInfoBar

**Files:**
- Create: `src/components/TabBar/TabBar.tsx`, `src/components/TabBar/Tab.tsx`, `src/components/FileInfoBar/FileInfoBar.tsx`

- [ ] **Step 1: Create Tab.tsx**

```typescript
interface Props {
  name: string
  isActive: boolean
  onClick: () => void
  onClose: (e: React.MouseEvent) => void
}

export function Tab({ name, isActive, onClick, onClose }: Props) {
  return (
    <button
      onClick={onClick}
      className={`group flex items-center gap-2 px-3 py-1.5 text-sm border-b-2 transition-colors ${
        isActive
          ? 'border-b-[var(--accent)] text-[var(--text-primary)]'
          : 'border-b-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
      }`}
    >
      <span className="truncate max-w-[160px]">{name.replace(/\.md$/, '')}</span>
      <span
        onClick={onClose}
        className="w-4 h-4 flex items-center justify-center rounded text-xs opacity-0 group-hover:opacity-100 hover:bg-[var(--border)] transition-opacity"
      >
        &times;
      </span>
    </button>
  )
}
```

- [ ] **Step 2: Create TabBar.tsx**

```typescript
import { useFileStore } from '@/stores/fileStore'
import { Tab } from './Tab'

export function TabBar() {
  const openTabs = useFileStore((s) => s.openTabs)
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const switchTab = useFileStore((s) => s.switchTab)
  const closeTab = useFileStore((s) => s.closeTab)
  const files = useFileStore((s) => s.files)

  if (openTabs.length === 0) return null

  return (
    <div className="flex items-center border-b border-[var(--border)] bg-[var(--surface)] overflow-x-auto shrink-0">
      {openTabs.map((tab) => {
        const file = files.get(tab.path)
        return (
          <Tab
            key={tab.path}
            name={file?.name ?? tab.path.split('/').pop() ?? ''}
            isActive={tab.path === activeTabPath}
            onClick={() => switchTab(tab.path)}
            onClose={(e) => {
              e.stopPropagation()
              closeTab(tab.path)
            }}
          />
        )
      })}
    </div>
  )
}
```

- [ ] **Step 3: Create FileInfoBar.tsx**

```typescript
import { useFileStore } from '@/stores/fileStore'
import { wordCount, readingTime, formatRelativeDate } from '@/utils/format'
import { useState } from 'react'

export function FileInfoBar() {
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const files = useFileStore((s) => s.files)
  const fileContents = useFileStore((s) => s.fileContents)
  const renameFile = useFileStore((s) => s.renameFile)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState('')

  if (!activeTabPath) return null
  const file = files.get(activeTabPath)
  if (!file) return null

  const content = fileContents.get(activeTabPath) ?? ''
  const words = wordCount(content)
  const time = readingTime(words)

  // Build breadcrumb from path
  const parts = activeTabPath.split('/')
  const breadcrumb = parts.slice(-3, -1).join(' / ')

  const startRename = () => {
    setEditName(file.name.replace(/\.md$/, ''))
    setEditing(true)
  }

  const commitRename = () => {
    if (editName.trim() && editName.trim() !== file.name.replace(/\.md$/, '')) {
      renameFile(activeTabPath, editName.trim())
    }
    setEditing(false)
  }

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        {editing ? (
          <input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setEditing(false) }}
            className="font-display text-lg font-semibold bg-transparent border-b border-[var(--accent)] outline-none"
            autoFocus
          />
        ) : (
          <h1
            className="font-display text-lg font-semibold truncate cursor-pointer hover:text-[var(--accent)] transition-colors"
            onDoubleClick={startRename}
            title="Double-click to rename"
          >
            {file.name.replace(/\.md$/, '')}
          </h1>
        )}
        <span className="text-xs text-[var(--text-secondary)] truncate">{breadcrumb}</span>
      </div>
      <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] shrink-0">
        <span>{words.toLocaleString()} words</span>
        <span>{time}</span>
        <span>{formatRelativeDate(file.modified)}</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Update ContentArea to use TabBar and FileInfoBar**

Replace `src/components/ContentArea/ContentArea.tsx`:

```typescript
import { useFileStore } from '@/stores/fileStore'
import { useUIStore } from '@/stores/uiStore'
import { TabBar } from '../TabBar/TabBar'
import { FileInfoBar } from '../FileInfoBar/FileInfoBar'
import { MarkdownViewer } from '../MarkdownViewer/MarkdownViewer'
import { Editor } from '../Editor/Editor'

export function ContentArea() {
  const activeTabPath = useFileStore((s) => s.activeTabPath)
  const fileContents = useFileStore((s) => s.fileContents)
  const editMode = useUIStore((s) => s.editMode)

  const content = activeTabPath ? fileContents.get(activeTabPath) ?? '' : ''

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
      <TabBar />
      <FileInfoBar />
      {activeTabPath ? (
        <div className="flex-1 overflow-y-auto">
          {editMode ? (
            <Editor content={content} filePath={activeTabPath} />
          ) : (
            <MarkdownViewer content={content} />
          )}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="font-display text-2xl text-[var(--text-secondary)] mb-2">
              Welcome to Markdown Vault
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Open a file from the sidebar or add a vault folder to get started
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 5: Create placeholder MarkdownViewer and Editor so it compiles**

Create `src/components/MarkdownViewer/MarkdownViewer.tsx`:

```typescript
import { renderMarkdown } from '@/utils/markdown'

interface Props {
  content: string
}

export function MarkdownViewer({ content }: Props) {
  const html = renderMarkdown(content)

  return (
    <div
      className="markdown-body"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
```

Create `src/components/Editor/Editor.tsx`:

```typescript
interface Props {
  content: string
  filePath: string
}

export function Editor({ content, filePath }: Props) {
  return (
    <div className="p-4">
      <p className="text-sm text-[var(--text-secondary)]">Editor placeholder for {filePath}</p>
      <pre className="mt-2 text-sm font-mono whitespace-pre-wrap">{content}</pre>
    </div>
  )
}
```

- [ ] **Step 6: Verify tabs and file info bar work**

```bash
npm run dev
```

Expected: Add a vault folder, click a .md file — it opens in a tab with the info bar showing name, word count, reading time. Markdown renders properly.

- [ ] **Step 7: Commit**

```bash
git add src/components/TabBar/ src/components/FileInfoBar/ src/components/ContentArea/ src/components/MarkdownViewer/ src/components/Editor/
git commit -m "feat: add tab bar, file info bar, markdown viewer, and content area"
```

---

## Task 12: CodeMirror Editor

**Files:**
- Modify: `src/components/Editor/Editor.tsx`

- [ ] **Step 1: Implement Editor.tsx with CodeMirror 6**

Replace `src/components/Editor/Editor.tsx`:

```typescript
import { useEffect, useRef, useCallback } from 'react'
import { EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { useFileStore } from '@/stores/fileStore'

interface Props {
  content: string
  filePath: string
}

export function Editor({ content, filePath }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const saveFile = useFileStore((s) => s.saveFile)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  const onUpdate = useCallback(
    (newContent: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        saveFile(filePath, newContent)
      }, 500)
    },
    [filePath, saveFile],
  )

  useEffect(() => {
    if (!containerRef.current) return

    const theme = EditorView.theme({
      '&': {
        height: '100%',
        fontSize: '14px',
        fontFamily: '"JetBrains Mono", monospace',
      },
      '.cm-content': {
        padding: '1rem 2rem',
        maxWidth: '780px',
        margin: '0 auto',
      },
      '.cm-gutters': {
        background: 'var(--sidebar-bg)',
        border: 'none',
        color: 'var(--text-secondary)',
      },
      '.cm-activeLine': {
        backgroundColor: 'var(--sidebar-bg)',
      },
      '&.cm-focused .cm-cursor': {
        borderLeftColor: 'var(--accent)',
      },
      '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
        backgroundColor: 'rgba(196, 101, 74, 0.2)',
      },
    })

    const state = EditorState.create({
      doc: content,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        drawSelection(),
        history(),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        theme,
        EditorView.lineWrapping,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onUpdate(update.state.doc.toString())
          }
        }),
      ],
    })

    const view = new EditorView({ state, parent: containerRef.current })
    viewRef.current = view

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      view.destroy()
    }
  }, [filePath]) // Re-create editor when file changes

  return <div ref={containerRef} className="h-full overflow-y-auto" />
}
```

- [ ] **Step 2: Add edit/read mode toggle button to FileInfoBar**

Add to `src/components/FileInfoBar/FileInfoBar.tsx`, inside the right-side div (alongside word count, etc.):

```typescript
// Add import at top:
import { useUIStore } from '@/stores/uiStore'

// Inside the component, before the return:
const editMode = useUIStore((s) => s.editMode)
const toggleEditMode = useUIStore((s) => s.toggleEditMode)

// Add this button inside the right-side flex div, before the word count span:
<button
  onClick={toggleEditMode}
  className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
    editMode
      ? 'bg-[var(--accent)] text-white'
      : 'bg-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
  }`}
>
  {editMode ? 'Editing' : 'Reading'}
</button>
```

- [ ] **Step 3: Verify editor works**

```bash
npm run dev
```

Expected: Open a file, click the "Reading" button to toggle to "Editing" — CodeMirror editor appears with syntax highlighting, line numbers, and word wrap. Edit text — it auto-saves after 500ms.

- [ ] **Step 4: Commit**

```bash
git add src/components/Editor/ src/components/FileInfoBar/
git commit -m "feat: add CodeMirror 6 markdown editor with auto-save"
```

---

## Task 13: Search Modal

**Files:**
- Create: `src/components/SearchModal/SearchModal.tsx`, `src/components/SearchModal/SearchResult.tsx`, `src/hooks/useSearch.ts`

- [ ] **Step 1: Implement useSearch.ts**

```typescript
import { useState, useCallback, useRef, useEffect } from 'react'
import { SearchIndex, type SearchHit } from '@/utils/search'
import { useFileStore } from '@/stores/fileStore'

const searchIndex = new SearchIndex()

export function useSearchIndex() {
  return searchIndex
}

export function useSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchHit[]>([])
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  const search = useCallback((q: string) => {
    setQuery(q)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      const hits = searchIndex.search(q)
      setResults(hits)
    }, 150)
  }, [])

  const commitSearch = useCallback((q: string) => {
    if (q.trim()) {
      setRecentSearches((prev) => [q, ...prev.filter((s) => s !== q)].slice(0, 5))
    }
  }, [])

  const clear = useCallback(() => {
    setQuery('')
    setResults([])
  }, [])

  return { query, results, recentSearches, search, commitSearch, clear }
}

export function useSearchIndexer() {
  const files = useFileStore((s) => s.files)
  const fileContents = useFileStore((s) => s.fileContents)

  // Build initial index from previews
  useEffect(() => {
    const entries = Array.from(files.values())
      .filter((f) => !f.isDirectory)
      .map((f) => ({
        path: f.path,
        name: f.name,
        content: fileContents.get(f.path) ?? f.preview,
      }))
    searchIndex.clear()
    searchIndex.addEntries(entries)
  }, [files, fileContents])

  // Progressive full-content indexing
  useEffect(() => {
    let cancelled = false
    async function indexAll() {
      const paths = Array.from(files.keys()).filter((p) => !fileContents.has(p))
      for (let i = 0; i < paths.length; i += 10) {
        if (cancelled) break
        const batch = paths.slice(i, i + 10)
        const contents = await Promise.all(batch.map((p) => window.api.readFile(p)))
        for (let j = 0; j < batch.length; j++) {
          searchIndex.updateEntry({
            path: batch[j],
            name: files.get(batch[j])?.name ?? '',
            content: contents[j],
          })
        }
        await new Promise((r) => setTimeout(r, 50))
      }
    }
    indexAll()
    return () => { cancelled = true }
  }, [files])
}
```

- [ ] **Step 2: Create SearchResult.tsx**

```typescript
import { useTagStore } from '@/stores/tagStore'
import { TagBadge } from '../TagManager/TagBadge'

interface Props {
  name: string
  path: string
  matchedLine: string
  onClick: () => void
}

export function SearchResult({ name, path, matchedLine, onClick }: Props) {
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)
  const entryTags = (fileTags[path] ?? []).map((id) => tags[id]).filter(Boolean)

  return (
    <button
      onClick={onClick}
      className="w-full text-left px-4 py-3 hover:bg-[var(--sidebar-bg)] transition-colors border-b border-[var(--border)]"
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="font-medium text-sm">{name.replace(/\.md$/, '')}</span>
        {entryTags.map((tag) => (
          <TagBadge key={tag.id} tag={tag} small />
        ))}
      </div>
      {matchedLine && (
        <p className="text-xs text-[var(--text-secondary)] truncate">{matchedLine}</p>
      )}
      <p className="text-xs text-[var(--text-secondary)] opacity-60 truncate mt-0.5">{path}</p>
    </button>
  )
}
```

- [ ] **Step 3: Create TagBadge.tsx (needed by SearchResult)**

Create `src/components/TagManager/TagBadge.tsx`:

```typescript
import type { Tag } from '@/types'

interface Props {
  tag: Tag
  small?: boolean
  onRemove?: () => void
}

export function TagBadge({ tag, small, onRemove }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${
        small ? 'text-[10px] px-1.5 py-0' : 'text-xs px-2 py-0.5'
      }`}
      style={{ backgroundColor: tag.color + '20', color: tag.color }}
    >
      {tag.name}
      {onRemove && (
        <button onClick={onRemove} className="hover:opacity-70">&times;</button>
      )}
    </span>
  )
}
```

- [ ] **Step 4: Create SearchModal.tsx**

```typescript
import { useEffect, useRef } from 'react'
import { useUIStore } from '@/stores/uiStore'
import { useFileStore } from '@/stores/fileStore'
import { useSearch } from '@/hooks/useSearch'
import { SearchResult } from './SearchResult'

export function SearchModal() {
  const searchOpen = useUIStore((s) => s.searchOpen)
  const setSearchOpen = useUIStore((s) => s.setSearchOpen)
  const openFile = useFileStore((s) => s.openFile)
  const { query, results, recentSearches, search, commitSearch, clear } = useSearch()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      clear()
    }
  }, [searchOpen, clear])

  if (!searchOpen) return null

  const handleSelect = (path: string) => {
    commitSearch(query)
    openFile(path)
    setSearchOpen(false)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/40"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-[var(--surface)] rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4">
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSearchOpen(false)
              if (e.key === 'Enter' && results.length > 0) handleSelect(results[0].path)
            }}
            placeholder="Search files..."
            className="w-full text-lg bg-transparent outline-none placeholder:text-[var(--text-secondary)]"
          />
        </div>
        <div className="max-h-80 overflow-y-auto">
          {query === '' && recentSearches.length > 0 && (
            <div className="px-4 py-2">
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-2">Recent Searches</p>
              {recentSearches.map((s) => (
                <button
                  key={s}
                  onClick={() => search(s)}
                  className="block w-full text-left text-sm py-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          {results.map((r) => (
            <SearchResult
              key={r.path}
              name={r.name}
              path={r.path}
              matchedLine={r.matchedLine}
              onClick={() => handleSelect(r.path)}
            />
          ))}
          {query && results.length === 0 && (
            <div className="px-4 py-6 text-center text-sm text-[var(--text-secondary)]">
              No results found
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Wire SearchModal and search indexer into App.tsx**

Add to `src/App.tsx`:

```typescript
// Add imports:
import { SearchModal } from './components/SearchModal/SearchModal'
import { useSearchIndexer } from './hooks/useSearch'

// Inside the App component, before the return:
useSearchIndexer()

// In the return, add SearchModal above MainLayout:
return (
  <>
    <SearchModal />
    <MainLayout />
  </>
)
```

- [ ] **Step 6: Verify search works**

```bash
npm run dev
```

Expected: Press Cmd+K — search modal appears. Type a query — results appear with file names and matched lines. Click a result — file opens in a tab.

- [ ] **Step 7: Commit**

```bash
git add src/components/SearchModal/ src/components/TagManager/TagBadge.tsx src/hooks/useSearch.ts src/App.tsx
git commit -m "feat: add global search modal with Fuse.js indexing and progressive content loading"
```

---

## Task 14: Tagging System

**Files:**
- Create: `src/components/TagManager/TagPicker.tsx`, `src/components/TagManager/TagManager.tsx`, `src/hooks/useTags.ts`

- [ ] **Step 1: Create useTags.ts**

```typescript
import { useTagStore } from '@/stores/tagStore'
import type { Tag } from '@/types'

export function useFileTags(path: string): Tag[] {
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)
  return (fileTags[path] ?? []).map((id) => tags[id]).filter(Boolean)
}

export function useAllTags(): Tag[] {
  const tags = useTagStore((s) => s.tags)
  return Object.values(tags)
}
```

- [ ] **Step 2: Create TagPicker.tsx**

```typescript
import { useState } from 'react'
import { useTagStore } from '@/stores/tagStore'
import { useAllTags } from '@/hooks/useTags'
import { TagBadge } from './TagBadge'

interface Props {
  filePath: string
  onClose: () => void
}

const DEFAULT_SUGGESTIONS = [
  { name: 'research', color: '#C4654A' },
  { name: 'design-spec', color: '#7A9E7E' },
  { name: 'architecture', color: '#5B8BD4' },
  { name: 'api', color: '#D4A65B' },
  { name: 'brainstorm', color: '#9B59B6' },
  { name: 'todo', color: '#E67E22' },
  { name: 'reference', color: '#6B7B8D' },
]

export function TagPicker({ filePath, onClose }: Props) {
  const allTags = useAllTags()
  const fileTags = useTagStore((s) => s.fileTags[filePath] ?? [])
  const { tagFile, untagFile, createTag } = useTagStore()
  const [newTagName, setNewTagName] = useState('')

  const handleToggle = (tagId: string) => {
    if (fileTags.includes(tagId)) {
      untagFile(filePath, tagId)
    } else {
      tagFile(filePath, tagId)
    }
  }

  const handleCreateAndApply = (name: string, color: string) => {
    createTag(name, color)
    // Find the newly created tag and apply it
    setTimeout(() => {
      const tags = useTagStore.getState().tags
      const newTag = Object.values(tags).find((t) => t.name === name)
      if (newTag) tagFile(filePath, newTag.id)
    }, 0)
  }

  return (
    <div className="absolute z-50 right-0 top-full mt-1 w-56 bg-[var(--surface)] rounded-lg shadow-lg border border-[var(--border)] overflow-hidden">
      <div className="p-2 border-b border-[var(--border)]">
        <input
          value={newTagName}
          onChange={(e) => setNewTagName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && newTagName.trim()) {
              handleCreateAndApply(newTagName.trim(), '#C4654A')
              setNewTagName('')
            }
            if (e.key === 'Escape') onClose()
          }}
          placeholder="New tag or filter..."
          className="w-full text-sm bg-transparent outline-none"
          autoFocus
        />
      </div>
      <div className="max-h-48 overflow-y-auto p-1">
        {allTags.length === 0 && (
          <div className="p-2">
            <p className="text-xs text-[var(--text-secondary)] mb-2">Suggested tags:</p>
            {DEFAULT_SUGGESTIONS.map((s) => (
              <button
                key={s.name}
                onClick={() => handleCreateAndApply(s.name, s.color)}
                className="flex items-center gap-2 w-full px-2 py-1 text-sm rounded hover:bg-[var(--sidebar-bg)] transition-colors"
              >
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name}
              </button>
            ))}
          </div>
        )}
        {allTags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => handleToggle(tag.id)}
            className="flex items-center gap-2 w-full px-2 py-1 text-sm rounded hover:bg-[var(--sidebar-bg)] transition-colors"
          >
            <span
              className={`w-3 h-3 rounded-full border-2 ${fileTags.includes(tag.id) ? '' : 'border-dashed'}`}
              style={{
                backgroundColor: fileTags.includes(tag.id) ? tag.color : 'transparent',
                borderColor: tag.color,
              }}
            />
            {tag.name}
          </button>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create TagManager.tsx (for settings)**

```typescript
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
          className="flex-1 px-3 py-1.5 text-sm bg-[var(--sidebar-bg)] rounded-md outline-none focus:ring-1 focus:ring-[var(--accent)]"
        />
        <button
          onClick={() => {
            if (newName.trim()) {
              createTag(newName.trim(), COLORS[allTags.length % COLORS.length])
              setNewName('')
            }
          }}
          className="px-3 py-1.5 text-sm bg-[var(--accent)] text-white rounded-md hover:opacity-90"
        >
          Add
        </button>
      </div>
      <div className="space-y-2">
        {allTags.map((tag) => (
          <div key={tag.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-[var(--sidebar-bg)]">
            <div className="flex gap-1">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => recolorTag(tag.id, c)}
                  className={`w-4 h-4 rounded-full ${tag.color === c ? 'ring-2 ring-offset-1 ring-[var(--text-primary)]' : ''}`}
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
                  if (e.key === 'Enter') { renameTag(tag.id, editName.trim()); setEditingId(null) }
                  if (e.key === 'Escape') setEditingId(null)
                }}
                className="flex-1 text-sm bg-transparent outline-none border-b border-[var(--accent)]"
                autoFocus
              />
            ) : (
              <span
                className="flex-1 text-sm cursor-pointer"
                onDoubleClick={() => { setEditingId(tag.id); setEditName(tag.name) }}
              >
                <TagBadge tag={tag} />
              </span>
            )}
            <button
              onClick={() => deleteTag(tag.id)}
              className="text-xs text-[var(--text-secondary)] hover:text-red-500 transition-colors"
            >
              Delete
            </button>
          </div>
        ))}
        {allTags.length === 0 && (
          <p className="text-sm text-[var(--text-secondary)]">No tags created yet</p>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Add tag picker to FileInfoBar**

In `src/components/FileInfoBar/FileInfoBar.tsx`, add tag display and picker toggle:

```typescript
// Add imports:
import { useFileTags } from '@/hooks/useTags'
import { TagBadge } from '../TagManager/TagBadge'
import { TagPicker } from '../TagManager/TagPicker'

// Inside component, add state:
const [showTagPicker, setShowTagPicker] = useState(false)
const entryTags = useFileTags(activeTabPath)

// Add inside the left side div, after the breadcrumb span:
<div className="relative no-drag">
  <div className="flex items-center gap-1">
    {entryTags.map((tag) => (
      <TagBadge key={tag.id} tag={tag} small />
    ))}
    <button
      onClick={() => setShowTagPicker(!showTagPicker)}
      className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent)] px-1"
    >
      + Tag
    </button>
  </div>
  {showTagPicker && <TagPicker filePath={activeTabPath} onClose={() => setShowTagPicker(false)} />}
</div>
```

- [ ] **Step 5: Verify tagging works**

```bash
npm run dev
```

Expected: Open a file, click "+ Tag" in the info bar — tag picker opens. Select/create tags. Tags show as colored badges. Tags persist after restart.

- [ ] **Step 6: Commit**

```bash
git add src/components/TagManager/ src/hooks/useTags.ts src/components/FileInfoBar/
git commit -m "feat: add tagging system with tag picker, tag manager, and tag badges"
```

---

## Task 15: Context Menu for File Tree

**Files:**
- Create: `src/components/FileTree/ContextMenu.tsx`
- Modify: `src/components/FileTree/FileTreeNode.tsx`

- [ ] **Step 1: Create ContextMenu.tsx**

```typescript
import { useEffect, useRef } from 'react'

interface MenuItem {
  label: string
  onClick: () => void
  danger?: boolean
}

interface Props {
  x: number
  y: number
  items: MenuItem[]
  onClose: () => void
}

export function ContextMenu({ x, y, items, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  return (
    <div
      ref={ref}
      className="fixed z-50 bg-[var(--surface)] border border-[var(--border)] rounded-lg shadow-lg py-1 min-w-[160px]"
      style={{ left: x, top: y }}
    >
      {items.map((item) => (
        <button
          key={item.label}
          onClick={() => { item.onClick(); onClose() }}
          className={`w-full text-left px-3 py-1.5 text-sm transition-colors ${
            item.danger
              ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
              : 'hover:bg-[var(--sidebar-bg)]'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Add context menu to FileTreeNode**

Update `src/components/FileTree/FileTreeNode.tsx` to add right-click handling:

```typescript
// Add imports:
import { ContextMenu } from './ContextMenu'
import { TagPicker } from '../TagManager/TagPicker'

// Add state inside the component:
const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null)
const [showTagPicker, setShowTagPicker] = useState(false)
const toggleFavorite = useTagStore((s) => s.toggleFavorite)
const favorites = useTagStore((s) => s.favorites)

// Add context menu handler:
const handleContextMenu = (e: React.MouseEvent) => {
  e.preventDefault()
  e.stopPropagation()
  setContextMenu({ x: e.clientX, y: e.clientY })
}

// For file nodes, add onContextMenu={handleContextMenu} to the button

// After the button, add:
{contextMenu && !entry.isDirectory && (
  <ContextMenu
    x={contextMenu.x}
    y={contextMenu.y}
    onClose={() => setContextMenu(null)}
    items={[
      { label: 'Open', onClick: () => openFile(entry.path) },
      { label: favorites.has(entry.path) ? 'Remove from Favorites' : 'Add to Favorites', onClick: () => toggleFavorite(entry.path) },
      { label: 'Tag...', onClick: () => setShowTagPicker(true) },
      { label: 'Reveal in Finder', onClick: () => window.api.showItemInFolder(entry.path) },
      { label: 'Move to Trash', onClick: () => window.api.trashFile(entry.path), danger: true },
    ]}
  />
)}
{showTagPicker && (
  <div className="relative">
    <TagPicker filePath={entry.path} onClose={() => setShowTagPicker(false)} />
  </div>
)}
```

- [ ] **Step 3: Verify context menu works**

```bash
npm run dev
```

Expected: Right-click a file in the tree — context menu appears with Open, Favorite, Tag, Reveal, Trash options.

- [ ] **Step 4: Commit**

```bash
git add src/components/FileTree/
git commit -m "feat: add context menu for file tree with tag, favorite, and trash actions"
```

---

## Task 16: Settings Panel

**Files:**
- Create: `src/components/Settings/Settings.tsx`, `src/components/Settings/VaultSettings.tsx`, `src/components/Settings/TagSettings.tsx`, `src/components/Settings/AppearanceSettings.tsx`
- Modify: `src/components/Sidebar/Sidebar.tsx`

- [ ] **Step 1: Create VaultSettings.tsx**

```typescript
import { useFileStore } from '@/stores/fileStore'

export function VaultSettings() {
  const vaultPaths = useFileStore((s) => s.vaultPaths)
  const addVault = useFileStore((s) => s.addVault)
  const removeVault = useFileStore((s) => s.removeVault)

  const handleAdd = async () => {
    const path = await window.api.selectFolder()
    if (path && !vaultPaths.includes(path)) {
      await addVault(path)
      const settings = await window.api.getSettings()
      await window.api.saveSettings({ ...settings, vaultPaths: [...settings.vaultPaths, path] })
    }
  }

  const handleRemove = async (path: string) => {
    removeVault(path)
    const settings = await window.api.getSettings()
    await window.api.saveSettings({ ...settings, vaultPaths: settings.vaultPaths.filter((p) => p !== path) })
  }

  return (
    <div>
      <h3 className="font-display text-lg font-semibold mb-4">Vault Folders</h3>
      <div className="space-y-2 mb-4">
        {vaultPaths.map((path) => (
          <div key={path} className="flex items-center justify-between p-2 bg-[var(--sidebar-bg)] rounded-md">
            <span className="text-sm truncate flex-1">{path}</span>
            <button onClick={() => handleRemove(path)} className="text-xs text-red-500 hover:opacity-70 ml-2">
              Remove
            </button>
          </div>
        ))}
        {vaultPaths.length === 0 && (
          <p className="text-sm text-[var(--text-secondary)]">No vault folders added</p>
        )}
      </div>
      <button onClick={handleAdd} className="px-3 py-1.5 text-sm bg-[var(--accent)] text-white rounded-md hover:opacity-90">
        Add Vault Folder
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Create TagSettings.tsx**

```typescript
import { TagManager } from '../TagManager/TagManager'

export function TagSettings() {
  return <TagManager />
}
```

- [ ] **Step 3: Create AppearanceSettings.tsx**

```typescript
import { useUIStore } from '@/stores/uiStore'

export function AppearanceSettings() {
  const theme = useUIStore((s) => s.theme)
  const setTheme = useUIStore((s) => s.setTheme)

  const handleThemeChange = (t: 'light' | 'dark' | 'system') => {
    setTheme(t)
    window.api.getSettings().then((s) => {
      window.api.saveSettings({ ...s, theme: t })
    })
  }

  return (
    <div>
      <h3 className="font-display text-lg font-semibold mb-4">Appearance</h3>
      <div className="space-y-2">
        {(['light', 'dark', 'system'] as const).map((t) => (
          <button
            key={t}
            onClick={() => handleThemeChange(t)}
            className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
              theme === t ? 'bg-[var(--accent)] text-white' : 'bg-[var(--sidebar-bg)] hover:opacity-80'
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <h3 className="font-display text-lg font-semibold mt-8 mb-4">Keyboard Shortcuts</h3>
      <div className="space-y-1 text-sm">
        {[
          ['Cmd+K', 'Global search'],
          ['Cmd+N', 'Quick capture'],
          ['Cmd+E', 'Toggle edit/read'],
          ['Cmd+B', 'Toggle sidebar'],
          ['Cmd+,', 'Settings'],
          ['Cmd+W', 'Close tab'],
          ['Cmd+Opt+Right', 'Next tab'],
          ['Cmd+Opt+Left', 'Previous tab'],
        ].map(([key, action]) => (
          <div key={key} className="flex justify-between py-1.5 border-b border-[var(--border)]">
            <span className="text-[var(--text-secondary)]">{action}</span>
            <kbd className="font-mono text-xs bg-[var(--sidebar-bg)] px-2 py-0.5 rounded">{key}</kbd>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create Settings.tsx**

```typescript
import { useState } from 'react'
import { VaultSettings } from './VaultSettings'
import { TagSettings } from './TagSettings'
import { AppearanceSettings } from './AppearanceSettings'

type SettingsTab = 'vaults' | 'tags' | 'appearance'

export function Settings() {
  const [tab, setTab] = useState<SettingsTab>('vaults')

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h2 className="font-display text-2xl font-bold mb-6">Settings</h2>
      <div className="flex gap-1 mb-6 border-b border-[var(--border)]">
        {([
          ['vaults', 'Vaults'],
          ['tags', 'Tags'],
          ['appearance', 'Appearance'],
        ] as [SettingsTab, string][]).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === key
                ? 'border-b-[var(--accent)] text-[var(--accent)]'
                : 'border-b-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'vaults' && <VaultSettings />}
      {tab === 'tags' && <TagSettings />}
      {tab === 'appearance' && <AppearanceSettings />}
    </div>
  )
}
```

- [ ] **Step 5: Wire Settings into Sidebar**

Update the settings section in `src/components/Sidebar/Sidebar.tsx`:

```typescript
// Add import:
import { Settings } from '../Settings/Settings'

// Replace the settings placeholder:
{activeView === 'settings' && <Settings />}
```

- [ ] **Step 6: Verify settings panel works**

```bash
npm run dev
```

Expected: Click "Settings" in sidebar nav — see Vaults, Tags, Appearance tabs. Add/remove vaults, create/manage tags, switch themes.

- [ ] **Step 7: Commit**

```bash
git add src/components/Settings/ src/components/Sidebar/Sidebar.tsx
git commit -m "feat: add settings panel with vault management, tag management, and appearance"
```

---

## Task 17: Dashboard

**Files:**
- Create: `src/components/Dashboard/Dashboard.tsx`, `src/components/Dashboard/StatCard.tsx`, `src/components/Dashboard/TagChart.tsx`, `src/components/Dashboard/Heatmap.tsx`

- [ ] **Step 1: Create StatCard.tsx**

```typescript
interface Props {
  label: string
  value: string | number
}

export function StatCard({ label, value }: Props) {
  return (
    <div className="bg-[var(--surface)] rounded-lg p-4 shadow-sm border border-[var(--border)]">
      <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-1">{label}</p>
      <p className="font-display text-2xl font-bold">{value}</p>
    </div>
  )
}
```

- [ ] **Step 2: Create TagChart.tsx**

```typescript
import { useTagStore } from '@/stores/tagStore'

export function TagChart() {
  const tags = useTagStore((s) => s.tags)
  const fileTags = useTagStore((s) => s.fileTags)

  const tagCounts: { name: string; color: string; count: number }[] = []
  for (const tag of Object.values(tags)) {
    const count = Object.values(fileTags).filter((ids) => ids.includes(tag.id)).length
    if (count > 0) tagCounts.push({ name: tag.name, color: tag.color, count })
  }
  tagCounts.sort((a, b) => b.count - a.count)

  const maxCount = Math.max(1, ...tagCounts.map((t) => t.count))

  if (tagCounts.length === 0) {
    return <p className="text-sm text-[var(--text-secondary)]">No tagged files yet</p>
  }

  return (
    <div className="space-y-2">
      {tagCounts.map((t) => (
        <div key={t.name} className="flex items-center gap-2">
          <span className="text-xs w-24 text-right truncate text-[var(--text-secondary)]">{t.name}</span>
          <div className="flex-1 h-5 bg-[var(--sidebar-bg)] rounded overflow-hidden">
            <div
              className="h-full rounded transition-all"
              style={{ width: `${(t.count / maxCount) * 100}%`, backgroundColor: t.color }}
            />
          </div>
          <span className="text-xs w-8 text-[var(--text-secondary)]">{t.count}</span>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Create Heatmap.tsx**

```typescript
import { useFileStore } from '@/stores/fileStore'
import { startOfWeek, addDays, format, subWeeks, isAfter } from 'date-fns'

export function Heatmap() {
  const files = useFileStore((s) => s.files)

  // Count files by date
  const dateCounts = new Map<string, number>()
  for (const file of files.values()) {
    const dateKey = format(new Date(file.created), 'yyyy-MM-dd')
    dateCounts.set(dateKey, (dateCounts.get(dateKey) ?? 0) + 1)
  }

  const maxCount = Math.max(1, ...dateCounts.values())
  const weeks = 26
  const today = new Date()
  const startDate = startOfWeek(subWeeks(today, weeks - 1), { weekStartsOn: 0 })
  const cellSize = 12
  const gap = 2

  const cells: { x: number; y: number; date: string; count: number }[] = []
  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < 7; d++) {
      const date = addDays(startDate, w * 7 + d)
      if (isAfter(date, today)) continue
      const key = format(date, 'yyyy-MM-dd')
      cells.push({
        x: w * (cellSize + gap),
        y: d * (cellSize + gap),
        date: key,
        count: dateCounts.get(key) ?? 0,
      })
    }
  }

  const getColor = (count: number): string => {
    if (count === 0) return 'var(--sidebar-bg)'
    const intensity = Math.min(count / maxCount, 1)
    const opacity = 0.2 + intensity * 0.8
    return `rgba(196, 101, 74, ${opacity})`
  }

  return (
    <div className="overflow-x-auto">
      <svg width={weeks * (cellSize + gap)} height={7 * (cellSize + gap)}>
        {cells.map((cell) => (
          <rect
            key={cell.date}
            x={cell.x}
            y={cell.y}
            width={cellSize}
            height={cellSize}
            rx={2}
            fill={getColor(cell.count)}
          >
            <title>{`${cell.date}: ${cell.count} file${cell.count !== 1 ? 's' : ''}`}</title>
          </rect>
        ))}
      </svg>
    </div>
  )
}
```

- [ ] **Step 4: Create Dashboard.tsx**

```typescript
import { useFileStore } from '@/stores/fileStore'
import { isThisWeek, isThisMonth } from 'date-fns'
import { formatFileSize } from '@/utils/format'
import { wordCount } from '@/utils/format'
import { StatCard } from './StatCard'
import { TagChart } from './TagChart'
import { Heatmap } from './Heatmap'

export function Dashboard() {
  const files = useFileStore((s) => s.files)
  const fileContents = useFileStore((s) => s.fileContents)

  const allFiles = Array.from(files.values()).filter((f) => !f.isDirectory)
  const totalFiles = allFiles.length
  const thisWeek = allFiles.filter((f) => isThisWeek(new Date(f.created))).length
  const thisMonth = allFiles.filter((f) => isThisMonth(new Date(f.created))).length
  const totalSize = allFiles.reduce((sum, f) => sum + f.size, 0)

  // Approximate total words from loaded content + preview estimates
  let totalWords = 0
  for (const file of allFiles) {
    const content = fileContents.get(file.path)
    if (content) {
      totalWords += wordCount(content)
    } else {
      totalWords += wordCount(file.preview) * 5 // rough estimate
    }
  }

  return (
    <div className="p-4 overflow-y-auto">
      <h2 className="font-display text-2xl font-bold mb-6">Dashboard</h2>
      <div className="grid grid-cols-2 gap-3 mb-6">
        <StatCard label="Total Files" value={totalFiles} />
        <StatCard label="This Week" value={thisWeek} />
        <StatCard label="This Month" value={thisMonth} />
        <StatCard label="Storage" value={formatFileSize(totalSize)} />
        <StatCard label="Total Words" value={totalWords.toLocaleString()} />
      </div>

      <div className="mb-6">
        <h3 className="font-display text-lg font-semibold mb-3">Tag Usage</h3>
        <TagChart />
      </div>

      <div>
        <h3 className="font-display text-lg font-semibold mb-3">Activity</h3>
        <Heatmap />
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Wire Dashboard into Sidebar**

Update `src/components/Sidebar/Sidebar.tsx`:

```typescript
// Add import:
import { Dashboard } from '../Dashboard/Dashboard'

// Replace dashboard placeholder:
{activeView === 'dashboard' && <Dashboard />}
```

- [ ] **Step 6: Verify dashboard works**

```bash
npm run dev
```

Expected: Click "Dashboard" in sidebar nav — see stat cards, tag usage bar chart, and activity heatmap.

- [ ] **Step 7: Commit**

```bash
git add src/components/Dashboard/ src/components/Sidebar/Sidebar.tsx
git commit -m "feat: add dashboard with stats, tag chart, and activity heatmap"
```

---

## Task 18: Quick Capture & Import

**Files:**
- Create: `src/components/QuickCapture/QuickCapture.tsx`
- Modify: `src/App.tsx`, `src/hooks/useKeyboard.ts`

- [ ] **Step 1: Create QuickCapture.tsx**

```typescript
import { useState, useEffect } from 'react'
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

  // Check clipboard on mount
  useEffect(() => {
    window.api.readClipboard().then((text) => {
      if (text && (text.includes('#') || text.includes('```') || text.includes('- '))) {
        setContent(text)
      }
    })
  }, [])

  const handleSave = async () => {
    if (!title.trim() || vaultPaths.length === 0) return
    const folder = vaultPaths[0]
    await createFile(folder, title.trim(), content)

    // Apply tags
    const filePath = `${folder}/${title.trim().endsWith('.md') ? title.trim() : title.trim() + '.md'}`
    for (const tagId of selectedTags) {
      tagFile(filePath, tagId)
    }

    setTitle('')
    setContent('')
    setSelectedTags([])
  }

  const toggleTag = (id: string) => {
    setSelectedTags((prev) => prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id])
  }

  return (
    <div className="h-screen flex flex-col bg-[var(--bg)] p-4">
      <h2 className="font-display text-lg font-semibold mb-3">Quick Capture</h2>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title..."
        className="w-full px-3 py-2 mb-3 text-sm bg-[var(--surface)] border border-[var(--border)] rounded-md outline-none focus:ring-1 focus:ring-[var(--accent)]"
        autoFocus
      />
      {Object.values(tags).length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {Object.values(tags).map((tag) => (
            <button
              key={tag.id}
              onClick={() => toggleTag(tag.id)}
              className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
                selectedTags.includes(tag.id) ? 'text-white' : 'opacity-50'
              }`}
              style={{ backgroundColor: selectedTags.includes(tag.id) ? tag.color : tag.color + '30' }}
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
        className="flex-1 w-full px-3 py-2 mb-3 text-sm font-mono bg-[var(--surface)] border border-[var(--border)] rounded-md outline-none resize-none focus:ring-1 focus:ring-[var(--accent)]"
      />
      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={!title.trim() || vaultPaths.length === 0}
          className="flex-1 py-2 text-sm bg-[var(--accent)] text-white rounded-md hover:opacity-90 disabled:opacity-40 transition-opacity"
        >
          Save to {vaultPaths[0]?.split('/').pop() ?? 'vault'}
        </button>
      </div>
      {vaultPaths.length === 0 && (
        <p className="text-xs text-red-500 mt-2">Add a vault folder in the main app first</p>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Wire QuickCapture into App.tsx for the floating window**

Update the quick capture check in `src/App.tsx`:

```typescript
// Add import:
import { QuickCapture } from './components/QuickCapture/QuickCapture'

// Replace the placeholder:
if (isQuickCapture) {
  return <QuickCapture />
}
```

- [ ] **Step 3: Add drag-and-drop to ContentArea**

Add to `src/components/ContentArea/ContentArea.tsx`:

```typescript
// Add state:
const [dragOver, setDragOver] = useState(false)
const vaultPaths = useFileStore((s) => s.vaultPaths)

// Add drag handlers to the outer div:
onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
onDragLeave={() => setDragOver(false)}
onDrop={async (e) => {
  e.preventDefault()
  setDragOver(false)
  if (vaultPaths.length === 0) return
  const files = Array.from(e.dataTransfer.files)
  for (const file of files) {
    if (file.name.endsWith('.md')) {
      await window.api.copyFileToVault(file.path, vaultPaths[0])
    }
  }
}}

// Add drag overlay (inside the outer div, before other content):
{dragOver && (
  <div className="absolute inset-0 z-40 bg-[var(--accent)]/10 border-2 border-dashed border-[var(--accent)] rounded-lg flex items-center justify-center">
    <p className="text-lg font-medium text-[var(--accent)]">Drop .md files here</p>
  </div>
)}
```

Also add `relative` to the outer div's className.

- [ ] **Step 4: Add Cmd+N shortcut for quick capture**

Update `src/hooks/useKeyboard.ts`, add inside the handleKeyDown function:

```typescript
if (meta && e.key === 'n') {
  e.preventDefault()
  window.api.openQuickCapture()
}
if (meta && e.key === ',') {
  e.preventDefault()
  useUIStore.getState().setActiveView('settings')
}
if (meta && e.key === 'w') {
  e.preventDefault()
  const { activeTabPath, closeTab } = useFileStore.getState()
  if (activeTabPath) closeTab(activeTabPath)
}
```

Add import for `useFileStore` at top of the file.

- [ ] **Step 5: Add tab switching shortcuts**

Add to the handleKeyDown function in `useKeyboard.ts`:

```typescript
if (meta && e.altKey && e.key === 'ArrowRight') {
  e.preventDefault()
  const { openTabs, activeTabPath, switchTab } = useFileStore.getState()
  const idx = openTabs.findIndex((t) => t.path === activeTabPath)
  if (idx < openTabs.length - 1) switchTab(openTabs[idx + 1].path)
}
if (meta && e.altKey && e.key === 'ArrowLeft') {
  e.preventDefault()
  const { openTabs, activeTabPath, switchTab } = useFileStore.getState()
  const idx = openTabs.findIndex((t) => t.path === activeTabPath)
  if (idx > 0) switchTab(openTabs[idx - 1].path)
}
```

- [ ] **Step 6: Verify quick capture and drag-and-drop work**

```bash
npm run dev
```

Expected: Cmd+N opens a quick capture floating window. Fill in title + content + tags → saves to vault. Drag .md files onto the main window → copies them to vault.

- [ ] **Step 7: Commit**

```bash
git add src/components/QuickCapture/ src/components/ContentArea/ src/hooks/useKeyboard.ts src/App.tsx
git commit -m "feat: add quick capture window, drag-and-drop import, and all keyboard shortcuts"
```

---

## Task 19: Export

**Files:**
- Modify: `src/components/FileInfoBar/FileInfoBar.tsx`

- [ ] **Step 1: Add export actions to FileInfoBar**

Add export buttons to `src/components/FileInfoBar/FileInfoBar.tsx`:

```typescript
// Add state:
const [showExportMenu, setShowExportMenu] = useState(false)

// Add export functions inside the component:
const handleExportPDF = async () => {
  if (!activeTabPath) return
  const html = `
    <html>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Source+Sans+3:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Source Sans 3', sans-serif; padding: 2rem; max-width: 780px; margin: 0 auto; }
          h1, h2, h3 { font-family: 'Playfair Display', serif; }
          code { font-family: 'JetBrains Mono', monospace; background: #f5f5f5; padding: 0.15em 0.4em; border-radius: 4px; }
          pre { background: #f5f5f5; padding: 1rem; border-radius: 8px; overflow-x: auto; }
          pre code { background: none; padding: 0; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #ddd; padding: 0.5em 0.75em; }
          blockquote { border-left: 3px solid #C4654A; padding-left: 1em; color: #666; }
        </style>
      </head>
      <body>${renderMarkdown(content)}</body>
    </html>
  `
  const defaultName = file.name.replace(/\.md$/, '.pdf')
  const outputPath = await window.api.selectSavePath(defaultName)
  if (outputPath) await window.api.exportPDF(html, outputPath)
  setShowExportMenu(false)
}

const handleCopyHTML = async () => {
  await window.api.writeClipboardHTML(renderMarkdown(content))
  setShowExportMenu(false)
}

// Add import for renderMarkdown:
import { renderMarkdown } from '@/utils/markdown'

// Add export button in the right-side div:
<div className="relative">
  <button
    onClick={() => setShowExportMenu(!showExportMenu)}
    className="px-2 py-0.5 rounded text-xs bg-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
  >
    Export
  </button>
  {showExportMenu && (
    <div className="absolute right-0 top-full mt-1 bg-[var(--surface)] border border-[var(--border)] rounded-lg shadow-lg py-1 min-w-[140px] z-50">
      <button onClick={handleExportPDF} className="w-full text-left px-3 py-1.5 text-sm hover:bg-[var(--sidebar-bg)]">
        Export as PDF
      </button>
      <button onClick={handleCopyHTML} className="w-full text-left px-3 py-1.5 text-sm hover:bg-[var(--sidebar-bg)]">
        Copy as HTML
      </button>
    </div>
  )}
</div>
```

- [ ] **Step 2: Verify export works**

```bash
npm run dev
```

Expected: Open a file, click "Export" → "Export as PDF" — save dialog appears, PDF is created. "Copy as HTML" copies rendered HTML to clipboard.

- [ ] **Step 3: Commit**

```bash
git add src/components/FileInfoBar/
git commit -m "feat: add PDF export and HTML clipboard copy"
```

---

## Task 20: Error Boundaries & Edge Cases

**Files:**
- Create: `src/components/ErrorBoundary.tsx`
- Modify: `src/components/Layout/MainLayout.tsx`

- [ ] **Step 1: Create ErrorBoundary.tsx**

```typescript
import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <p className="text-sm text-red-500 mb-2">Something went wrong</p>
            <p className="text-xs text-[var(--text-secondary)] mb-4">{this.state.error?.message}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="px-3 py-1.5 text-sm bg-[var(--accent)] text-white rounded-md"
            >
              Try Again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
```

- [ ] **Step 2: Wrap Sidebar and ContentArea in error boundaries**

Update `src/components/Layout/MainLayout.tsx`:

```typescript
// Add import:
import { ErrorBoundary } from '../ErrorBoundary'

// Wrap Sidebar and ContentArea:
{sidebarVisible && (
  <ErrorBoundary>
    <Sidebar width={sidebarWidth} />
  </ErrorBoundary>
)}
<ErrorBoundary>
  <ContentArea />
</ErrorBoundary>
```

- [ ] **Step 3: Add large file warning to ContentArea**

In `src/components/ContentArea/ContentArea.tsx`, add a size check before rendering the editor:

```typescript
const file = activeTabPath ? files.get(activeTabPath) : null

// Before the editor/viewer render, add:
const isLargeFile = file && file.size > 1024 * 1024 // > 1MB
```

In the render, if `isLargeFile && editMode`, show a warning instead of the editor:

```typescript
{isLargeFile && editMode ? (
  <div className="flex-1 flex items-center justify-center">
    <div className="text-center">
      <p className="text-sm text-[var(--text-secondary)] mb-2">
        This file is larger than 1MB ({formatFileSize(file!.size)})
      </p>
      <p className="text-xs text-[var(--text-secondary)] mb-4">
        Editing large files may be slow. View in read mode instead.
      </p>
    </div>
  </div>
) : editMode ? (
  <Editor content={content} filePath={activeTabPath!} />
) : (
  <MarkdownViewer content={content} />
)}
```

Add `import { formatFileSize } from '@/utils/format'` and `const files = useFileStore((s) => s.files)`.

- [ ] **Step 4: Commit**

```bash
git add src/components/ErrorBoundary.tsx src/components/Layout/MainLayout.tsx src/components/ContentArea/ContentArea.tsx
git commit -m "feat: add error boundaries, large file warning, and edge case handling"
```

---

## Task 21: Packaging

**Files:**
- Modify: `electron-builder.yml`, `package.json`

- [ ] **Step 1: Verify build compiles**

```bash
npm run build
```

Expected: Build completes with output in `dist/` (renderer) and `dist-electron/` (main process).

- [ ] **Step 2: Package for macOS**

```bash
npm run package
```

Expected: `release/` directory contains a `.dmg` file. Open it to verify the app launches.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "chore: verify build and packaging for macOS"
```

---

## Task 22: Final Integration Test

- [ ] **Step 1: Manual smoke test checklist**

Run `npm run dev` and verify each feature:

1. Add a vault folder via sidebar or settings
2. File tree shows all .md files recursively
3. Click a file — opens in tab with markdown rendered
4. Toggle edit mode — CodeMirror editor appears, can edit and auto-saves
5. Open multiple files — tabs work, switching and closing
6. Right-click file — context menu works (favorite, tag, reveal, trash)
7. Tags: create tags, assign to files, filter by tags
8. Search (Cmd+K) — finds files by name and content
9. Dashboard shows correct stats, tag chart, heatmap
10. Quick Capture (Cmd+N) — floating window, saves file
11. Drag .md file onto window — imports to vault
12. Export PDF and copy HTML work
13. Dark mode toggle works
14. Sidebar resize and collapse (Cmd+B) work
15. Settings: add/remove vaults, manage tags, switch themes
16. All keyboard shortcuts function

- [ ] **Step 2: Fix any issues found**

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "feat: complete Markdown Vault v0.1.0 — all features implemented"
```
