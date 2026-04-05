# GitHub Actions Release Workflow — Design Spec

## Overview

Automated CI and release pipeline for Markdown Vault, an Electron desktop app (macOS). Uses semantic-release with conventional commits to automatically version, build, code-sign, notarize, and publish GitHub Releases with DMG artifacts for both Intel (x64) and Apple Silicon (arm64).

## Decisions

- **Trigger model:** Automatic on merge to `main` via conventional commit analysis (semantic-release)
- **Platform:** macOS only (DMG)
- **Architectures:** Separate x64 and arm64 builds
- **Versioning tool:** semantic-release
- **Code signing:** Yes — Apple Developer ID + notarization
- **Workflow structure:** Two separate workflows (ci.yml + release.yml)

## Workflow 1: CI (`ci.yml`)

**Trigger:** Every push and pull request to any branch.

### Job: `test` (ubuntu-latest)

1. Checkout code
2. Setup Node.js (LTS) with npm cache
3. `npm ci`
4. `npm run test:run`
5. `npx tsc --noEmit` (type checking)

### Job: `build-check` (ubuntu-latest, parallel with test)

1. Checkout code
2. Setup Node.js (LTS) with npm cache
3. `npm ci`
4. `npm run build`

Purpose: verify source compiles and tests pass. No electron-builder packaging.

## Workflow 2: Release (`release.yml`)

**Trigger:** Push to `main` branch only.

### Job 1: `test` (ubuntu-latest)

Same steps as CI `test` job. Acts as a gate — downstream jobs depend on this passing.

### Job 2: `release` (ubuntu-latest, needs `test`)

1. Checkout with `persist-credentials: false`, `fetch-depth: 0` (semantic-release needs full git history)
2. Setup Node.js
3. `npm ci`
4. `npx semantic-release`
   - Analyzes conventional commits since last release
   - Determines version bump (patch/minor/major)
   - Updates `package.json` version
   - Generates `CHANGELOG.md`
   - Creates git tag (e.g., `v1.1.0`)
   - Creates GitHub Release
5. Capture outputs via job outputs:
   - `new_release_published` (true/false) — used by `build-mac` as a condition (`if: needs.release.outputs.new_release_published == 'true'`)
   - `new_release_version` — the version string (e.g., `1.1.0`)
   - `new_release_git_tag` — the tag (e.g., `v1.1.0`)
6. If no releasable commits, `new_release_published` is false and `build-mac` is skipped

### Job 3: `build-mac` (macos-latest, needs `release`, conditional on version published)

**Matrix strategy:** `arch: [x64, arm64]`

1. Checkout the tagged commit using `ref: needs.release.outputs.new_release_git_tag`
2. Setup Node.js
3. `npm ci`
4. `npm run build`
5. `electron-builder --mac --${matrix.arch}`
   - Produces `Markdown Vault-<version>-<arch>.dmg`
6. Code sign and notarize via electron-builder environment variables
7. Upload DMGs to the GitHub Release using `gh release upload` with the tag from `needs.release.outputs.new_release_git_tag`

## Code Signing & Notarization

### Required GitHub Secrets

| Secret | Purpose |
|--------|---------|
| `MAC_CERTS` | Base64-encoded `.p12` certificate (Developer ID Application) |
| `MAC_CERTS_PASSWORD` | Password for the `.p12` file |
| `APPLE_ID` | Apple ID email |
| `APPLE_ID_PASSWORD` | App-specific password (generated at appleid.apple.com) |
| `APPLE_TEAM_ID` | Apple Developer team ID |
| `GH_TOKEN` | GitHub personal access token with `repo` scope (for semantic-release) |

### How It Works

electron-builder reads environment variables for signing and notarization:

- `CSC_LINK` / `CSC_KEY_PASSWORD` — code signing certificate
- `APPLE_ID` / `APPLE_ID_PASSWORD` / `APPLE_TEAM_ID` — notarization credentials

The workflow decodes `MAC_CERTS` from base64 and sets these env vars. electron-builder signs the app, submits to Apple for notarization, waits for approval, and staples the ticket.

### Entitlements

A `build/entitlements.mac.plist` file is required for hardened runtime (mandatory for notarization). Minimal entitlements for Markdown Vault:

- `com.apple.security.cs.allow-jit` — required by Electron
- `com.apple.security.cs.allow-unsigned-executable-memory` — required by Electron

## semantic-release Configuration

### Config file: `.releaserc.json`

```json
{
  "branches": ["main"],
  "plugins": [
    "@semantic-release/commit-analyzer",
    "@semantic-release/release-notes-generator",
    ["@semantic-release/changelog", { "changelogFile": "CHANGELOG.md" }],
    ["@semantic-release/npm", { "npmPublish": false }],
    ["@semantic-release/git", {
      "assets": ["package.json", "CHANGELOG.md"],
      "message": "chore(release): ${nextRelease.version}"
    }],
    "@semantic-release/github"
  ]
}
```

### Plugins (execution order)

1. `@semantic-release/commit-analyzer` — determines version bump from conventional commits
2. `@semantic-release/release-notes-generator` — generates release notes
3. `@semantic-release/changelog` — writes `CHANGELOG.md`
4. `@semantic-release/npm` — updates `package.json` version (`npmPublish: false`)
5. `@semantic-release/git` — commits `package.json` and `CHANGELOG.md` back to repo
6. `@semantic-release/github` — creates GitHub Release

### Commit-to-version mapping

- `fix:` commits → patch bump (0.1.0 → 0.1.1)
- `feat:` commits → minor bump (0.1.0 → 0.2.0)
- `BREAKING CHANGE:` in body or `feat!:` → major bump (0.1.0 → 1.0.0)
- `docs:`, `chore:`, `refactor:` → no release

## Files to Create

| File | Purpose |
|------|---------|
| `.github/workflows/ci.yml` | CI workflow — tests + build check on every push/PR |
| `.github/workflows/release.yml` | Release workflow — semantic-release + build + sign + upload |
| `.releaserc.json` | semantic-release configuration |
| `build/entitlements.mac.plist` | macOS entitlements for hardened runtime |

## Files to Modify

| File | Change |
|------|--------|
| `electron-builder.yml` | Add `hardenedRuntime`, `notarize: true`, entitlements paths, arch-specific artifact naming |
| `package.json` | Add `semantic-release` and plugins as devDependencies |

## Manual Steps (User)

These cannot be automated and must be done by the developer:

1. Generate a Developer ID Application certificate and export as `.p12` from Keychain Access
2. Create an app-specific password at [appleid.apple.com](https://appleid.apple.com)
3. Create a GitHub personal access token with `repo` scope
4. Add all 6 secrets to GitHub repo Settings → Secrets and variables → Actions

## No Application Code Changes

This spec is purely CI/CD and build configuration. No changes to source code in `src/` or `electron/`.
