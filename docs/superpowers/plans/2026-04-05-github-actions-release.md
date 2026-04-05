# GitHub Actions Release Workflow — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Automated CI and release pipeline that versions, builds, code-signs, notarizes, and publishes macOS DMGs to GitHub Releases on every merge to main.

**Architecture:** Two GitHub Actions workflows — `ci.yml` (test + build-check on every push/PR) and `release.yml` (semantic-release + electron-builder matrix build on push to main). semantic-release handles versioning and changelog from conventional commits. electron-builder handles DMG packaging with code signing and notarization via environment variables.

**Tech Stack:** GitHub Actions, semantic-release, electron-builder, Apple code signing/notarization

---

### File Map

| File | Action | Responsibility |
|------|--------|---------------|
| `.gitignore` | Modify | Remove `build/` — it contains icons and entitlements needed by electron-builder, not build output |
| `build/entitlements.mac.plist` | Create | macOS entitlements for hardened runtime (required for notarization) |
| `electron-builder.yml` | Modify | Add hardened runtime, notarize, entitlements, arch-aware artifact naming |
| `.releaserc.json` | Create | semantic-release plugin configuration |
| `.github/workflows/ci.yml` | Create | CI workflow — test + type-check + build verification |
| `.github/workflows/release.yml` | Create | Release workflow — semantic-release + matrix build + sign + upload |
| `package.json` | Modify | Add semantic-release and plugins as devDependencies |

---

### Task 1: Fix .gitignore and add entitlements plist

**Why first:** The `build/` directory is currently gitignored, but it contains `icons/mac/icon.icns` referenced by `electron-builder.yml`. It also needs the new entitlements file. These must be tracked for CI to work.

**Files:**
- Modify: `.gitignore`
- Create: `build/entitlements.mac.plist`

- [ ] **Step 1: Remove `build/` from `.gitignore`**

Edit `.gitignore` — remove the `build/` line. The actual build outputs are already covered by `dist/`, `dist-electron/`, and `release/`.

`.gitignore` should become:

```
node_modules/
dist/
dist-electron/
release/
.DS_Store
.idea/
*.log
```

- [ ] **Step 2: Create the entitlements plist**

Create `build/entitlements.mac.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>com.apple.security.cs.allow-jit</key>
    <true/>
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>
</dict>
</plist>
```

- [ ] **Step 3: Track the build directory contents**

Run:
```bash
git add build/
git status
```
Expected: `build/icon.icns`, `build/icons/`, and `build/entitlements.mac.plist` are now staged.

- [ ] **Step 4: Commit**

```bash
git add .gitignore build/
git commit -m "chore: track build assets and add macOS entitlements plist"
```

---

### Task 2: Update electron-builder config for signing and notarization

**Files:**
- Modify: `electron-builder.yml`

- [ ] **Step 1: Update electron-builder.yml**

Replace the full contents of `electron-builder.yml` with:

```yaml
appId: com.markdownvault.app
productName: Markdown Vault
directories:
  output: release
mac:
  target:
    - dmg
  category: public.app-category.productivity
  icon: build/icons/mac/icon.icns
  hardenedRuntime: true
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist
  notarize: true
dmg:
  artifactName: "${productName}-${version}-${arch}.${ext}"
```

Changes from original:
- Added `hardenedRuntime: true` (required for notarization)
- Added `entitlements` and `entitlementsInherit` paths
- Added `notarize: true` (electron-builder v24+ built-in notarization)
- Changed `artifactName` to include `${arch}` so x64 and arm64 DMGs have distinct names

- [ ] **Step 2: Commit**

```bash
git add electron-builder.yml
git commit -m "chore: configure electron-builder for code signing and notarization"
```

---

### Task 3: Add semantic-release config and dependencies

**Files:**
- Create: `.releaserc.json`
- Modify: `package.json`

- [ ] **Step 1: Create `.releaserc.json`**

Create `.releaserc.json` at project root:

```json
{
  "branches": ["main"],
  "plugins": [
    "@semantic-release/commit-analyzer",
    "@semantic-release/release-notes-generator",
    ["@semantic-release/changelog", { "changelogFile": "CHANGELOG.md" }],
    ["@semantic-release/npm", { "npmPublish": false }],
    [
      "@semantic-release/git",
      {
        "assets": ["package.json", "CHANGELOG.md"],
        "message": "chore(release): ${nextRelease.version}"
      }
    ],
    "@semantic-release/github"
  ]
}
```

- [ ] **Step 2: Install semantic-release and plugins**

Run:
```bash
npm install --save-dev semantic-release @semantic-release/changelog @semantic-release/git
```

Note: `@semantic-release/commit-analyzer`, `@semantic-release/release-notes-generator`, `@semantic-release/npm`, and `@semantic-release/github` are included with the `semantic-release` package — no separate install needed.

- [ ] **Step 3: Verify installation**

Run:
```bash
npx semantic-release --dry-run 2>&1 | head -20
```

Expected: Output starts with semantic-release loading and analyzing commits. It may report "no previous release found" and attempt a version — that's correct for a first run. No crash or missing plugin errors.

- [ ] **Step 4: Commit**

```bash
git add .releaserc.json package.json package-lock.json
git commit -m "chore: add semantic-release config and dependencies"
```

---

### Task 4: Create CI workflow

**Files:**
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Create directory structure**

Run:
```bash
mkdir -p .github/workflows
```

- [ ] **Step 2: Create `.github/workflows/ci.yml`**

```yaml
name: CI

on:
  push:
    branches: ['**']
  pull_request:
    branches: ['**']

jobs:
  test:
    name: Test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci

      - name: Run tests
        run: npm run test:run

      - name: Type check
        run: npx tsc --noEmit

  build-check:
    name: Build Check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci

      - name: Build
        run: npm run build
```

- [ ] **Step 3: Validate YAML syntax**

Run:
```bash
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/ci.yml'))" && echo "YAML valid"
```

Expected: `YAML valid`

- [ ] **Step 4: Commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: add CI workflow for tests and build checks"
```

---

### Task 5: Create release workflow

**Files:**
- Create: `.github/workflows/release.yml`

- [ ] **Step 1: Create `.github/workflows/release.yml`**

```yaml
name: Release

on:
  push:
    branches: [main]

jobs:
  test:
    name: Test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci

      - name: Run tests
        run: npm run test:run

      - name: Type check
        run: npx tsc --noEmit

  release:
    name: Release
    needs: test
    runs-on: ubuntu-latest
    outputs:
      new_release_published: ${{ steps.semantic.outputs.new_release_published }}
      new_release_version: ${{ steps.semantic.outputs.new_release_version }}
      new_release_git_tag: ${{ steps.semantic.outputs.new_release_git_tag }}
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci

      - name: Semantic Release
        id: semantic
        uses: cycjimmy/semantic-release-action@v4
        env:
          GITHUB_TOKEN: ${{ secrets.GH_TOKEN }}

  build-mac:
    name: Build macOS (${{ matrix.arch }})
    needs: release
    if: needs.release.outputs.new_release_published == 'true'
    runs-on: macos-latest
    strategy:
      matrix:
        arch: [x64, arm64]
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ needs.release.outputs.new_release_git_tag }}

      - uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci

      - name: Build app
        run: npm run build

      - name: Package DMG
        run: npx electron-builder --mac --${{ matrix.arch }}
        env:
          CSC_LINK: ${{ secrets.MAC_CERTS }}
          CSC_KEY_PASSWORD: ${{ secrets.MAC_CERTS_PASSWORD }}
          APPLE_ID: ${{ secrets.APPLE_ID }}
          APPLE_ID_PASSWORD: ${{ secrets.APPLE_ID_PASSWORD }}
          APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}

      - name: Upload DMG to GitHub Release
        run: gh release upload ${{ needs.release.outputs.new_release_git_tag }} release/*.dmg --clobber
        env:
          GH_TOKEN: ${{ secrets.GH_TOKEN }}
```

- [ ] **Step 2: Validate YAML syntax**

Run:
```bash
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/release.yml'))" && echo "YAML valid"
```

Expected: `YAML valid`

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/release.yml
git commit -m "ci: add release workflow with semantic-release, build, sign, and notarize"
```

---

### Task 6: Final verification and documentation commit

- [ ] **Step 1: Verify all files exist**

Run:
```bash
ls -la .github/workflows/ci.yml .github/workflows/release.yml .releaserc.json build/entitlements.mac.plist electron-builder.yml
```

Expected: All 5 files listed with non-zero sizes.

- [ ] **Step 2: Validate both workflow files**

Run:
```bash
python3 -c "
import yaml
for f in ['.github/workflows/ci.yml', '.github/workflows/release.yml']:
    yaml.safe_load(open(f))
    print(f'{f}: valid')
"
```

Expected:
```
.github/workflows/ci.yml: valid
.github/workflows/release.yml: valid
```

- [ ] **Step 3: Verify semantic-release config is valid JSON**

Run:
```bash
python3 -c "import json; json.load(open('.releaserc.json')); print('valid')"
```

Expected: `valid`

- [ ] **Step 4: Verify entitlements plist is well-formed**

Run:
```bash
plutil -lint build/entitlements.mac.plist
```

Expected: `build/entitlements.mac.plist: OK`

- [ ] **Step 5: Check git status is clean**

Run:
```bash
git status
git log --oneline -6
```

Expected: Working tree is clean. Recent commits show the 5 commits from Tasks 1-5.
