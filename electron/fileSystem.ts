import { promises as fs } from 'node:fs'
import path from 'node:path'
import { type FSWatcher, watch } from 'chokidar'
import { shell } from 'electron'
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
        children.push(childDir)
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

export async function createFolder(folderPath: string): Promise<void> {
  await fs.mkdir(folderPath, { recursive: true })
}

export async function moveItem(sourcePath: string, destFolder: string): Promise<string> {
  const name = path.basename(sourcePath)
  const destPath = path.join(destFolder, name)
  // Check if destination already exists
  try {
    await fs.access(destPath)
    throw new Error(`An item named "${name}" already exists in the destination folder`)
  } catch (err: unknown) {
    if (err instanceof Error && 'code' in err && (err as NodeJS.ErrnoException).code === 'ENOENT') {
      // Destination doesn't exist — safe to move
    } else {
      throw err
    }
  }
  await fs.rename(sourcePath, destPath)
  return destPath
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
    ignored: /(^|[/\\])\./,
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 300 },
  })

  watcher.on('add', async (filePath) => {
    if (!filePath.endsWith('.md')) return
    try {
      const entry = await buildFileEntry(filePath)
      fileEventCallback?.({ type: 'added', path: filePath, entry })
    } catch {
      /* file may have been removed already */
    }
  })

  watcher.on('addDir', async (dirPath) => {
    if (dirPath === vaultPath) return
    try {
      const entry = await buildFileEntry(dirPath)
      entry.children = []
      fileEventCallback?.({ type: 'added', path: dirPath, entry })
    } catch {
      /* ignore */
    }
  })

  watcher.on('change', async (filePath) => {
    if (!filePath.endsWith('.md')) return
    try {
      const entry = await buildFileEntry(filePath)
      fileEventCallback?.({ type: 'changed', path: filePath, entry })
    } catch {
      /* ignore */
    }
  })

  watcher.on('unlink', (filePath) => {
    if (!filePath.endsWith('.md')) return
    fileEventCallback?.({ type: 'removed', path: filePath })
  })

  watcher.on('unlinkDir', (dirPath) => {
    fileEventCallback?.({ type: 'removed', path: dirPath })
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
