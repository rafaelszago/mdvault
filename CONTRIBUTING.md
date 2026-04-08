# Contributing to MDVault

Thanks for your interest in contributing! This document covers everything you need to get started.

## Code of Conduct

This project and everyone participating in it are governed by the [Code of Conduct](./CODE_OF_CONDUCT.md). By participating, you agree to uphold it.

## Getting set up

```bash
git clone https://github.com/rafaelszago/mdvault.git
cd mdvault
npm install
npm run dev
```

Requirements:

- Node.js 20+ (LTS)
- npm 10+
- macOS for full packaging support (the app itself runs on any Electron-supported OS in dev mode)

## Making changes

1. Fork the repo and create a branch from `main`.
2. Make your changes.
3. Run the quality checks locally:
   ```bash
   npm run test:run     # unit tests
   npx tsc --noEmit     # type check
   npm run lint         # biome lint
   npm run format       # biome format
   ```
4. Commit using the Conventional Commits format (see below).
5. Push and open a pull request.

## Commit messages — Conventional Commits (required)

Releases are cut automatically by [semantic-release](https://github.com/semantic-release/semantic-release) based on commit messages. Following the [Conventional Commits](https://www.conventionalcommits.org/) spec is **mandatory** — non-conforming commits will not trigger a release and may be squashed on merge.

Format:

```
<type>(<optional scope>): <description>

[optional body]

[optional footer]
```

Common types:

| Type | Meaning | Release |
|---|---|---|
| `fix` | Bug fix | Patch (1.0.0 → 1.0.1) |
| `feat` | New feature | Minor (1.0.0 → 1.1.0) |
| `feat!` or `BREAKING CHANGE:` in body | Breaking change | Major (1.0.0 → 2.0.0) |
| `docs` | Documentation only | No release |
| `chore` | Tooling, deps, housekeeping | No release |
| `refactor` | Code change that doesn't fix a bug or add a feature | No release |
| `test` | Adding or updating tests | No release |
| `ci` | CI/CD configuration | No release |
| `perf` | Performance improvement | Patch |

Examples:

```
feat(editor): add vim keybindings support
fix(search): handle empty query without crashing
docs: clarify vault setup in README
feat!: require Node 20+

BREAKING CHANGE: drops support for Node 18
```

## Pull request guidelines

- Keep PRs focused. One feature or fix per PR.
- Update relevant docs if behavior changes.
- Add or update tests for any new logic.
- Link related issues in the PR description (`Closes #123`).
- PRs are squash-merged by default — make sure the squash commit title follows Conventional Commits.

## Reporting bugs

Please use the [bug report template](./.github/ISSUE_TEMPLATE/bug_report.md) and include:

- MDVault version
- macOS version
- Reproduction steps
- Expected vs actual behavior
- Console logs or screenshots if applicable

## Proposing features

For larger features, open a [feature request issue](./.github/ISSUE_TEMPLATE/feature_request.md) first to discuss the approach before writing code. This saves wasted effort if the direction doesn't fit the project.

## Release process

Releases are fully automated on pushes to `main`:

1. `semantic-release` analyzes commits since the last tag
2. Bumps the version in `package.json` and `CHANGELOG.md`
3. Creates a git tag and GitHub Release
4. Triggers parallel macOS builds (x64 + arm64)
5. Uploads signed `.dmg` artifacts to the Release

Contributors don't need to touch versions or changelogs manually.

## Questions?

Open a [discussion](https://github.com/rafaelszago/mdvault/discussions) or an issue.
