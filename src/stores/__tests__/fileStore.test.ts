import { beforeEach, describe, expect, it, vi } from 'vitest'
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
    const file = {
      path: '/vault/test.md',
      name: 'test.md',
      size: 100,
      created: 1000,
      modified: 2000,
      preview: 'hello',
      isDirectory: false,
    }
    useFileStore.setState({ files: new Map([[file.path, file]]) })
    await useFileStore.getState().openFile(file.path)
    expect(useFileStore.getState().activeTabPath).toBe(file.path)
    expect(useFileStore.getState().openTabs.length).toBe(1)
    expect(useFileStore.getState().fileContents.has(file.path)).toBe(true)
  })

  it('closes a tab', async () => {
    const file = {
      path: '/vault/test.md',
      name: 'test.md',
      size: 100,
      created: 1000,
      modified: 2000,
      preview: 'hello',
      isDirectory: false,
    }
    useFileStore.setState({ files: new Map([[file.path, file]]) })
    await useFileStore.getState().openFile(file.path)
    useFileStore.getState().closeTab(file.path)
    expect(useFileStore.getState().openTabs.length).toBe(0)
    expect(useFileStore.getState().activeTabPath).toBeNull()
  })

  it('switches between tabs', async () => {
    const file1 = {
      path: '/vault/a.md',
      name: 'a.md',
      size: 100,
      created: 1000,
      modified: 2000,
      preview: '',
      isDirectory: false,
    }
    const file2 = {
      path: '/vault/b.md',
      name: 'b.md',
      size: 200,
      created: 1000,
      modified: 2000,
      preview: '',
      isDirectory: false,
    }
    useFileStore.setState({
      files: new Map([
        [file1.path, file1],
        [file2.path, file2],
      ]),
    })
    await useFileStore.getState().openFile(file1.path)
    await useFileStore.getState().openFile(file2.path)
    expect(useFileStore.getState().activeTabPath).toBe(file2.path)
    useFileStore.getState().switchTab(file1.path)
    expect(useFileStore.getState().activeTabPath).toBe(file1.path)
  })

  it('handles file removed event', async () => {
    const file = {
      path: '/vault/test.md',
      name: 'test.md',
      size: 100,
      created: 1000,
      modified: 2000,
      preview: '',
      isDirectory: false,
    }
    useFileStore.setState({ files: new Map([[file.path, file]]) })
    await useFileStore.getState().openFile(file.path)
    useFileStore.getState().handleFileEvent({ type: 'removed', path: file.path })
    expect(useFileStore.getState().files.has(file.path)).toBe(false)
    expect(useFileStore.getState().openTabs.length).toBe(0)
  })

  it('tracks recently opened (max 10)', async () => {
    const files = new Map<string, any>()
    for (let i = 0; i < 12; i++) {
      const f = {
        path: `/vault/${i}.md`,
        name: `${i}.md`,
        size: 100,
        created: 1000,
        modified: 2000,
        preview: '',
        isDirectory: false,
      }
      files.set(f.path, f)
    }
    useFileStore.setState({ files })
    for (let i = 0; i < 12; i++) await useFileStore.getState().openFile(`/vault/${i}.md`)
    expect(useFileStore.getState().recentlyOpened.length).toBe(10)
  })
})
