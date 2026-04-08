# Security Policy

## Supported versions

Security fixes are applied to the latest released version only. Please always run the most recent MDVault release from the [Releases page](https://github.com/rafaelszago/mdvault/releases/latest).

| Version | Supported |
|---|---|
| Latest release | Yes |
| Older releases | No |

## Reporting a vulnerability

**Please do not open public GitHub issues for security vulnerabilities.**

If you discover a security issue, report it privately using [GitHub's private vulnerability reporting](https://github.com/rafaelszago/mdvault/security/advisories/new).

Alternatively, you can email the maintainer directly. Check the repository's [commit history](https://github.com/rafaelszago/mdvault/commits/main) for the maintainer's contact email.

Please include:

- A description of the vulnerability
- Steps to reproduce
- Affected version(s)
- Potential impact
- Any suggested mitigation

## What to expect

- **Acknowledgment:** within 72 hours of receiving your report
- **Initial assessment:** within one week
- **Fix timeline:** depends on severity and complexity
- **Disclosure:** coordinated with you once a fix is available

## Scope

In scope:

- The Electron main process (`electron/`)
- The renderer code (`src/`)
- IPC communication and path validation
- Shipped build and signing pipeline

Out of scope:

- Vulnerabilities in upstream dependencies (report those to the respective projects)
- Issues requiring physical access to an unlocked machine
- Social engineering
- Denial of service via resource exhaustion in dev tooling
