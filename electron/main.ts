import { app, BrowserWindow, ipcMain, dialog, clipboard } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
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
