import type { FileEntry, FileEvent, Settings, TagStoreData } from './index'

export interface ElectronAPI {
  scanVault(path: string): Promise<FileEntry[]>
  readFile(path: string): Promise<string>
  writeFile(path: string, content: string): Promise<void>
  renameFile(oldPath: string, newPath: string): Promise<void>
  createFile(folder: string, name: string, content: string): Promise<string>
  copyFileToVault(source: string, destFolder: string): Promise<string>
  trashFile(path: string): Promise<void>
  createFolder(folderPath: string): Promise<void>
  moveItem(sourcePath: string, destFolder: string): Promise<string>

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

  getPathForFile(file: File): string
}

declare global {
  interface Window {
    api: ElectronAPI
  }
}
