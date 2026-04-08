import { contextBridge, ipcRenderer, webUtils } from 'electron'

contextBridge.exposeInMainWorld('api', {
  // File operations
  scanVault: (path: string) => ipcRenderer.invoke('scan-vault', path),
  readFile: (path: string) => ipcRenderer.invoke('read-file', path),
  writeFile: (path: string, content: string) => ipcRenderer.invoke('write-file', path, content),
  renameFile: (oldPath: string, newPath: string) =>
    ipcRenderer.invoke('rename-file', oldPath, newPath),
  createFile: (folder: string, name: string, content: string) =>
    ipcRenderer.invoke('create-file', folder, name, content),
  copyFileToVault: (source: string, dest: string) =>
    ipcRenderer.invoke('copy-file-to-vault', source, dest),
  trashFile: (path: string) => ipcRenderer.invoke('trash-file', path),
  createFolder: (folderPath: string) => ipcRenderer.invoke('create-folder', folderPath),
  moveItem: (sourcePath: string, destFolder: string) =>
    ipcRenderer.invoke('move-item', sourcePath, destFolder),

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
  exportPDF: (html: string, outputPath: string) =>
    ipcRenderer.invoke('export-pdf', html, outputPath),

  // Clipboard
  readClipboard: () => ipcRenderer.invoke('read-clipboard'),
  writeClipboardHTML: (html: string) => ipcRenderer.invoke('write-clipboard-html', html),

  // Shell
  showItemInFolder: (path: string) => ipcRenderer.send('show-item-in-folder', path),

  // Quick capture
  openQuickCapture: () => ipcRenderer.send('open-quick-capture'),

  // File utilities
  getPathForFile: (file: File) => webUtils.getPathForFile(file),
})
