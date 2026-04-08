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
  createFolder: (parentPath: string, name: string) => Promise<string>
  moveItem: (sourcePath: string, destFolder: string) => Promise<void>
  refreshVaults: () => Promise<void>
  handleFileEvent: (event: FileEvent) => void
  hydrateFromScan: (
    vaultPaths: string[],
    treeResults: FileEntry[][],
    recentlyOpened: string[],
  ) => void
}

function addToRecent(list: string[], path: string, max = 10): string[] {
  const filtered = list.filter((p) => p !== path)
  return [path, ...filtered].slice(0, max)
}

function insertIntoTree(tree: FileEntry[], parentPath: string, entry: FileEntry): FileEntry[] {
  return tree.map((node) => {
    if (node.path === parentPath && node.isDirectory) {
      if (node.children?.some((c) => c.path === entry.path)) return node
      return { ...node, children: [...(node.children ?? []), entry] }
    }
    if (node.isDirectory && node.children) {
      return { ...node, children: insertIntoTree(node.children, parentPath, entry) }
    }
    return node
  })
}

function removeFromTree(tree: FileEntry[], targetPath: string): FileEntry[] {
  return tree
    .filter((node) => node.path !== targetPath)
    .map((node) => {
      if (node.isDirectory && node.children) {
        return { ...node, children: removeFromTree(node.children, targetPath) }
      }
      return node
    })
}

function updateInTree(tree: FileEntry[], targetPath: string, entry: FileEntry): FileEntry[] {
  return tree.map((node) => {
    if (node.path === targetPath) {
      return { ...node, ...entry, children: node.children }
    }
    if (node.isDirectory && node.children) {
      return { ...node, children: updateInTree(node.children, targetPath, entry) }
    }
    return node
  })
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
    if (get().vaultPaths.includes(path)) return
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
      const openTabs = alreadyOpen ? s.openTabs : [...s.openTabs, { path, scrollPosition: 0 }]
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
        if (openTabs.length === 0) activeTabPath = null
        else activeTabPath = openTabs[Math.min(idx, openTabs.length - 1)].path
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
    const newPath = `${dir}/${newName.endsWith('.md') ? newName : `${newName}.md`}`
    await window.api.renameFile(oldPath, newPath)
    set((s) => {
      const newFiles = new Map(s.files)
      const entry = newFiles.get(oldPath)
      if (entry) {
        newFiles.delete(oldPath)
        newFiles.set(newPath, {
          ...entry,
          path: newPath,
          name: newName.endsWith('.md') ? newName : `${newName}.md`,
        })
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
        openTabs: s.openTabs.map((t) => (t.path === oldPath ? { ...t, path: newPath } : t)),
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

  createFolder: async (parentPath, name) => {
    const folderPath = `${parentPath}/${name}`
    await window.api.createFolder(folderPath)
    // Optimistically insert the folder into the tree (scanVault prunes empty dirs)
    const newEntry: FileEntry = {
      path: folderPath,
      name,
      size: 0,
      created: Date.now(),
      modified: Date.now(),
      preview: '',
      isDirectory: true,
      children: [],
    }
    set((s) => ({ fileTree: insertIntoTree(s.fileTree, parentPath, newEntry) }))
    return folderPath
  },

  moveItem: async (sourcePath, destFolder) => {
    await window.api.moveItem(sourcePath, destFolder)
    // Chokidar will pick up the changes and trigger refreshVaults via file events.
    // But moves (unlink+add) can be messy — do a full rescan to be safe.
    await get().refreshVaults()
  },

  refreshVaults: async () => {
    const { vaultPaths } = get()
    const treeResults: FileEntry[][] = []
    for (const vp of vaultPaths) {
      const tree = await window.api.scanVault(vp)
      treeResults.push(tree)
    }
    const files = new Map<string, FileEntry>()
    const fileTree: FileEntry[] = []
    for (const trees of treeResults) {
      fileTree.push(...trees)
      const flatten = (entries: FileEntry[]) => {
        for (const entry of entries) {
          if (!entry.isDirectory) files.set(entry.path, entry)
          if (entry.children) flatten(entry.children)
        }
      }
      flatten(trees)
    }
    set((s) => ({
      files,
      fileTree,
      // Update open tabs — remove any that no longer exist
      openTabs: s.openTabs.filter((t) => files.has(t.path)),
      activeTabPath: s.activeTabPath && files.has(s.activeTabPath) ? s.activeTabPath : null,
    }))
  },

  handleFileEvent: (event) => {
    set((s) => {
      const newFiles = new Map(s.files)
      if (event.type === 'added' && event.entry) {
        if (!event.entry.isDirectory) newFiles.set(event.path, event.entry)
        const parentPath = event.path.substring(0, event.path.lastIndexOf('/'))
        return {
          files: newFiles,
          fileTree: insertIntoTree(s.fileTree, parentPath, event.entry),
          recentlyAdded: event.entry.isDirectory
            ? s.recentlyAdded
            : addToRecent(s.recentlyAdded, event.path),
        }
      }
      if (event.type === 'changed' && event.entry) {
        const lastWrite = s.lastWriteTimestamp.get(event.path)
        if (lastWrite && Date.now() - lastWrite < 2000) return s
        newFiles.set(event.path, event.entry)
        return { files: newFiles, fileTree: updateInTree(s.fileTree, event.path, event.entry) }
      }
      if (event.type === 'removed') {
        newFiles.delete(event.path)
        const newContents = new Map(s.fileContents)
        newContents.delete(event.path)
        return {
          files: newFiles,
          fileContents: newContents,
          fileTree: removeFromTree(s.fileTree, event.path),
          openTabs: s.openTabs.filter((t) => t.path !== event.path),
          activeTabPath:
            s.activeTabPath === event.path
              ? s.openTabs.length > 1
                ? (s.openTabs.find((t) => t.path !== event.path)?.path ?? null)
                : null
              : s.activeTabPath,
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
    recentlyAdded.sort((a, b) => (files.get(b)?.created ?? 0) - (files.get(a)?.created ?? 0))
    const uniqueVaultPaths = [...new Set(vaultPaths)]
    set({
      vaultPaths: uniqueVaultPaths,
      files,
      fileTree,
      recentlyOpened: recentlyOpened.filter((p) => files.has(p)),
      recentlyAdded: recentlyAdded.slice(0, 10),
    })
  },
}))
