## [1.0.4](https://github.com/rafaelszago/mdvault/compare/v1.0.3...v1.0.4) (2026-04-08)


### Bug Fixes

* **styles:** repair Tailwind v4 setup so utility classes actually apply ([afcf462](https://github.com/rafaelszago/mdvault/commit/afcf462df1ff9d8887a47e17cc17ee3feb5fb3e9))

## [1.0.3](https://github.com/rafaelszago/markdown-vault/compare/v1.0.2...v1.0.3) (2026-04-05)


### Bug Fixes

* add --publish never to electron-builder to prevent GH_TOKEN error ([b1d851e](https://github.com/rafaelszago/markdown-vault/commit/b1d851e89c99473b3f1d5c3fb3d650f4322f0ff2))

## [1.0.2](https://github.com/rafaelszago/markdown-vault/compare/v1.0.1...v1.0.2) (2026-04-05)


### Bug Fixes

* disable notarization for faster CI builds ([e1504dc](https://github.com/rafaelszago/markdown-vault/commit/e1504dce80655227c1fdf37238e2001602b8af2b))

## [1.0.1](https://github.com/rafaelszago/markdown-vault/compare/v1.0.0...v1.0.1) (2026-04-05)


### Bug Fixes

* add missing icon to quick capture window ([ce9ac8c](https://github.com/rafaelszago/markdown-vault/commit/ce9ac8cbc2d4eed3b7a7432d149b66bfa03018b1))

# 1.0.0 (2026-04-05)


### Bug Fixes

* add [skip ci] to semantic-release commit message ([ba3312c](https://github.com/rafaelszago/markdown-vault/commit/ba3312c5eaa17c3255c177daab63ec6a41af73a6))
* define __dirname for ESM in Electron main process ([3a46610](https://github.com/rafaelszago/markdown-vault/commit/3a46610ed6db1bb3ffd8f7174b1d153fda4c08c0))
* keep create dropdown within sidebar bounds ([e27feda](https://github.com/rafaelszago/markdown-vault/commit/e27fedab12a42eee51b63e2fca03a65de922a395))
* migrate to Tailwind v4 CSS-based config with [@import](https://github.com/import) syntax ([4971532](https://github.com/rafaelszago/markdown-vault/commit/4971532188a1628fad105909310b24c4b5188db0))
* move Dashboard/Settings to content area, improve spacing and visual polish ([407be52](https://github.com/rafaelszago/markdown-vault/commit/407be529e54f32fac15b5224c14dcc494d5ccc4c))
* resolve TypeScript errors and build issues ([8905af3](https://github.com/rafaelszago/markdown-vault/commit/8905af3f8317fc3036c6fb9e4b99038aba2e9e6a))


### Features

* add CodeMirror 6 markdown editor with auto-save ([09580e0](https://github.com/rafaelszago/markdown-vault/commit/09580e081ed8a6e77c486cdfa4b318125ceefcb8))
* add context menu for file tree with favorite and trash actions ([ad02650](https://github.com/rafaelszago/markdown-vault/commit/ad026503fe8f266646c30f6afe8d29675ad5f114))
* add dashboard with stats, tag chart, and activity heatmap ([844d87a](https://github.com/rafaelszago/markdown-vault/commit/844d87ae13825c3433a58bdeaa67185254f20d89))
* add Electron main process with IPC handlers and preload bridge ([ba0292e](https://github.com/rafaelszago/markdown-vault/commit/ba0292eb378c5c24aa3f7c0cf0abf00c4d2be88b))
* add electron-store module with typed schema ([345d0af](https://github.com/rafaelszago/markdown-vault/commit/345d0af211bd0f035f5d39e43ae625c9c9e3b572))
* add error boundaries and large file warning ([8ca6b9a](https://github.com/rafaelszago/markdown-vault/commit/8ca6b9a0d4ccacf12439452ef4bb00f0d6615fcd))
* add file system module with scan, CRUD, and chokidar watching ([1347ce3](https://github.com/rafaelszago/markdown-vault/commit/1347ce3b9851c38690ff2fe42fe5a4a5da75ea94))
* add folder creation, file info bar, dashboard improvements, and agent-browser skill ([a97cb7c](https://github.com/rafaelszago/markdown-vault/commit/a97cb7ceccd7b745dd3d5b08d508541258c2e77c))
* add format, markdown, and search utilities with tests ([a39e153](https://github.com/rafaelszago/markdown-vault/commit/a39e15326d01cc7deda622a74c376447a9f0d8dd))
* add global CSS with design tokens and markdown typography styles ([898f336](https://github.com/rafaelszago/markdown-vault/commit/898f336cc63abb460012631c62074c0a4465221f))
* add global search modal with Fuse.js indexing ([0a51d56](https://github.com/rafaelszago/markdown-vault/commit/0a51d5633614b22e4d907c70df399ed15d44156a))
* add InlineFileInput component for inline file creation ([15d3910](https://github.com/rafaelszago/markdown-vault/commit/15d3910f4edaca2800cea862bfd371d91a396319))
* add New File option to folder context menus ([2be2853](https://github.com/rafaelszago/markdown-vault/commit/2be2853053ea578f5f96d5e79151be32ed24662d))
* add PDF export and HTML clipboard copy ([82257cd](https://github.com/rafaelszago/markdown-vault/commit/82257cdd3fdc9efccf6d499a192baf51645122fc))
* add quick capture window and drag-and-drop import ([b045907](https://github.com/rafaelszago/markdown-vault/commit/b045907cc66d9b56aebcc1b549943676b89852c6))
* add React entry, app shell, main layout with title bar ([c2c6b7a](https://github.com/rafaelszago/markdown-vault/commit/c2c6b7aa23dbd939245c87e033dfb931f9b3bc32))
* add settings panel with vault management, tag management, and appearance ([62e1252](https://github.com/rafaelszago/markdown-vault/commit/62e12524cdabb513ff7bd15f971c228187a93102))
* add sidebar with resize, quick access, nav, theme toggle, and file tree ([88462cc](https://github.com/rafaelszago/markdown-vault/commit/88462cc3f97b7750423003885fd806139113826f))
* add tab bar, file info bar, markdown viewer, and content area ([73f056f](https://github.com/rafaelszago/markdown-vault/commit/73f056f6fe88797d68525e70ff054158efa49a21))
* add tagging system with tag picker, manager, and badges ([ff4b6cd](https://github.com/rafaelszago/markdown-vault/commit/ff4b6cd684a9b276246c625bf14436e008c55080))
* add TypeScript type definitions for all shared interfaces ([b5c38b0](https://github.com/rafaelszago/markdown-vault/commit/b5c38b0e94a220b416b26c4dfa0da6a51a7710e4))
* add Zustand stores for files, tags, and UI state with tests ([e5f3590](https://github.com/rafaelszago/markdown-vault/commit/e5f3590bbeacdc79397938168075937e84c99580))
* comprehensive design overhaul — sleek dark theme with depth and polish ([471f91b](https://github.com/rafaelszago/markdown-vault/commit/471f91ba763dc89667b78b38aaea5538a07fc2ec)), closes [#0F0F11](https://github.com/rafaelszago/markdown-vault/issues/0F0F11) [#1A1A1](https://github.com/rafaelszago/markdown-vault/issues/1A1A1)
* replace + button with create dropdown in file tree ([3db069a](https://github.com/rafaelszago/markdown-vault/commit/3db069a5e4608680b18f1b205d6aa68d2ce7a73b))
* restyle Dashboard, Settings, TagManager to match design system ([44f0e76](https://github.com/rafaelszago/markdown-vault/commit/44f0e762774a9b05e35529e51aadad8ff127a837))
* scaffold project with Electron + React + Vite + Tailwind ([c56243e](https://github.com/rafaelszago/markdown-vault/commit/c56243e30b5c8b036bddb6e3baea932f887e7699))
