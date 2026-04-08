import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { app, BrowserWindow, clipboard, dialog, ipcMain } from 'electron'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

import {
  copyFileToVault,
  createFile,
  createFolder,
  moveItem,
  readFile,
  renameFile,
  scanVault,
  setFileEventCallback,
  showItemInFolder,
  trashFile,
  unwatchVault,
  watchVault,
  writeFile,
} from './fileSystem.js'
import {
  getFavorites,
  getRecentlyOpened,
  getSettings,
  getTags,
  saveFavorites,
  saveRecentlyOpened,
  saveSettings,
  saveTags,
} from './store.js'

let mainWindow: BrowserWindow | null = null
let quickCaptureWindow: BrowserWindow | null = null

function assertPathInVault(targetPath: string): void {
  const { vaultPaths } = getSettings()
  const resolved = path.resolve(targetPath)
  const inVault = vaultPaths.some((vp) => {
    const root = path.resolve(vp)
    return resolved === root || resolved.startsWith(root + path.sep)
  })
  if (!inVault) {
    throw new Error('Access denied: path is outside vault directories')
  }
}

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    icon: path.join(__dirname, '..', 'build', 'icons', 'png', '512x512.png'),
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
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
    icon: path.join(__dirname, '..', 'build', 'icons', 'png', '512x512.png'),
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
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

// IPC: File operations (scan-vault has no path guard — it's used to add new vaults)
ipcMain.handle('scan-vault', (_, vaultPath: string) => scanVault(vaultPath))
ipcMain.handle('read-file', (_, filePath: string) => {
  assertPathInVault(filePath)
  return readFile(filePath)
})
ipcMain.handle('write-file', (_, filePath: string, content: string) => {
  assertPathInVault(filePath)
  return writeFile(filePath, content)
})
ipcMain.handle('rename-file', (_, oldPath: string, newPath: string) => {
  assertPathInVault(oldPath)
  assertPathInVault(newPath)
  return renameFile(oldPath, newPath)
})
ipcMain.handle('create-file', (_, folder: string, name: string, content: string) => {
  assertPathInVault(folder)
  return createFile(folder, name, content)
})
ipcMain.handle('copy-file-to-vault', (_, source: string, dest: string) => {
  assertPathInVault(dest)
  return copyFileToVault(source, dest)
})
ipcMain.handle('trash-file', (_, filePath: string) => {
  assertPathInVault(filePath)
  return trashFile(filePath)
})
ipcMain.handle('create-folder', (_, folderPath: string) => {
  assertPathInVault(folderPath)
  return createFolder(folderPath)
})
ipcMain.handle('move-item', (_, sourcePath: string, destFolder: string) => {
  assertPathInVault(sourcePath)
  assertPathInVault(destFolder)
  return moveItem(sourcePath, destFolder)
})

// IPC: Dialogs
ipcMain.handle('select-folder', async () => {
  if (!mainWindow) return null
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory', 'createDirectory'],
  })
  return result.canceled ? null : result.filePaths[0]
})

ipcMain.handle('select-save-path', async (_, defaultName: string) => {
  if (!mainWindow) return null
  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: defaultName,
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  })
  return result.canceled ? null : result.filePath
})

// IPC: Watchers (watch-vault has no path guard — called when adding new vaults)
ipcMain.on('watch-vault', (_, vaultPath: string) => watchVault(vaultPath))
ipcMain.on('unwatch-vault', (_, vaultPath: string) => {
  assertPathInVault(vaultPath)
  unwatchVault(vaultPath)
})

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
  const win = new BrowserWindow({
    show: false,
    webPreferences: { nodeIntegration: false, contextIsolation: true },
  })
  try {
    await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)
    const pdfBuffer = await win.webContents.printToPDF({})
    const { writeFile: fsWrite } = await import('node:fs/promises')
    await fsWrite(outputPath, pdfBuffer)
  } finally {
    win.close()
  }
})

// IPC: Clipboard
ipcMain.handle('read-clipboard', () => clipboard.readText())
ipcMain.handle('write-clipboard-html', (_, html: string) => {
  clipboard.writeHTML(html)
})

// IPC: Shell
ipcMain.on('show-item-in-folder', (_, filePath: string) => {
  assertPathInVault(filePath)
  showItemInFolder(filePath)
})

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
