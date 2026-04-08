# MDVault

[![CI](https://github.com/rafaelszago/mdvault/actions/workflows/ci.yml/badge.svg)](https://github.com/rafaelszago/mdvault/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/rafaelszago/mdvault?sort=semver)](https://github.com/rafaelszago/mdvault/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A beautiful, distraction-free desktop app for organizing, writing, and managing your markdown files. Built with Electron, React, and CodeMirror.

![Screenshot](screenshot.png)

> **Platform support:** MDVault currently ships as a signed macOS `.dmg` (Intel and Apple Silicon). Windows and Linux builds are not yet provided — contributions welcome!

## Download

Grab the latest macOS build from the [**Releases page**](https://github.com/rafaelszago/mdvault/releases/latest). Not a developer? That's all you need — download the `.dmg`, drag MDVault to Applications, and launch.

If you'd rather build from source, keep reading.

## Features

**Multi-vault file management** -- Add multiple folders as vaults and browse them in a unified file tree. Create, rename, move, and delete files and folders with drag-and-drop support, including importing `.md` files straight from Finder.

**Editor & reader modes** -- Write in a CodeMirror-powered editor with syntax highlighting, then switch to a rendered preview with `Cmd+E`. Auto-saves as you type. Handles large files gracefully with read-only warnings for files over 1 MB.

**Tagging system** -- Create color-coded tags, apply them to files, and filter the file tree instantly. Bulk-tag multiple files at once. Tags persist across sessions.

**Global search** -- `Cmd+K` opens a fast, fuzzy search across all file names and contents, powered by Fuse.js. Recent searches are remembered.

**Quick capture** -- `Cmd+N` opens a floating always-on-top window for jotting down quick notes. Detects markdown in your clipboard and pre-fills the content field.

**Dashboard & analytics** -- See total files, word count, storage usage, files created this week/month, tag usage charts, and an activity heatmap.

**Tabbed editing** -- Open multiple files in tabs. Reorder with drag-and-drop, navigate with `Cmd+Opt+Arrow`.

**Export** -- Export any note as a styled PDF or copy rendered HTML to your clipboard.

**Theming** -- Light, dark, and system-following themes with smooth transitions.

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Cmd+K` | Global search |
| `Cmd+N` | Quick capture |
| `Cmd+E` | Toggle edit / read mode |
| `Cmd+B` | Toggle sidebar |
| `Cmd+,` | Settings |
| `Cmd+W` | Close tab |
| `Cmd+Opt+Arrow` | Navigate tabs |

## Getting Started

### Prerequisites

- Node.js 20+ (LTS)
- npm 10+

### Install

```bash
git clone https://github.com/rafaelszago/mdvault.git
cd mdvault
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Package (macOS .dmg)

```bash
npm run package
```

The packaged app will be in `release/`.

## Tech Stack

- **Electron** -- Desktop shell with secure context isolation
- **React 19** -- UI framework
- **CodeMirror 6** -- Markdown editor with syntax highlighting
- **Zustand** -- Lightweight state management
- **Tailwind CSS 4** -- Styling
- **Vite** -- Build tooling
- **Fuse.js** -- Fuzzy search
- **Chokidar** -- Real-time file system watching
- **markdown-it** -- Markdown rendering
- **highlight.js** -- Code block syntax highlighting
- **Vitest** -- Testing

## Project Structure

```
electron/          Electron main process, file system, IPC
src/
  components/      React components (editor, sidebar, dashboard, etc.)
  stores/          Zustand stores (files, tags, UI state)
  hooks/           Keyboard shortcuts, search indexing
  styles/          Global CSS, markdown styles
```

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a PR — it covers the dev setup, commit conventions, and how releases are cut.

For security issues, please follow the process in [SECURITY.md](./SECURITY.md) rather than opening a public issue.

## License

[MIT](./LICENSE) © Rafael Zago
