# sync-drive

[![CI](https://github.com/jeffmanns/sync-drive/actions/workflows/ci.yml/badge.svg)](https://github.com/jeffmanns/sync-drive/actions/workflows/ci.yml)

> Keep a backup drive an exact, verified copy of your everyday drive. Nothing changes until you approve it.

A personal macOS desktop app that compares an everyday external drive (the **Primary**) against its backup (the **Replica**), shows you every difference, and brings the Replica up to date once you approve.

## Safety guarantees

- 🔒 **The Primary is never written to.** It is remounted read-only for every Update ([ADR 0013](docs/adr/0013-the-primary-is-remounted-read-only-for-each-update.md)).
- ✅ **Every copy is verified.** Each one is read back from the Replica and its SHA-256 checksum compared with the Primary's ([ADR 0010](docs/adr/0010-copies-verified-by-sha-256.md)).
- 🗂 **Deletions are recoverable.** Removed files go to a Holding area on the Replica instead of being destroyed ([ADR 0006](docs/adr/0006-when-the-holding-area-is-emptied.md)).
- 🛑 **Safety stop.** Refuses to delete more than 10% of the Replica (and over 100 files) unless you type the number of deletions ([ADR 0008](docs/adr/0008-safety-stops.md)).
- 🧾 **Nothing happens without approval.** Copies, Moves and Deletions each have their own Approval, and a Summary says exactly what will happen first.
- 🧱 **No half-written files.** Copies are written under a temporary name and renamed into place only when complete.

## Features

- **Quick compare** (size and modification date) or **Deep verify** (full checksums on both drives)
- Moved files are detected and **renamed** on the Replica rather than copied again
- **Exclusions** and **limiting a run to one folder**
- Reads and copies several files at once on SSDs, one at a time on spinning disks
- Copies keep dates, Finder tags, extended attributes, permissions and flags
- Drives are recognised by **Volume ID**, so renaming a drive doesn't matter
- A plain-text **Update log** of every run, kept on the Mac

## Tech stack

| Layer         | Technology                                                         |
| ------------- | ------------------------------------------------------------------ |
| Desktop shell | [Electron](https://www.electronjs.org/) 45                         |
| UI            | [React](https://react.dev/) 19                                     |
| Language      | [TypeScript](https://www.typescriptlang.org/) 7                    |
| Bundler       | [esbuild](https://esbuild.github.io/)                              |
| Native helper | C (built with `clang`), copies files with all their metadata       |
| Tests         | Node's built-in test runner on Electron, Playwright for end-to-end |
| CI            | GitHub Actions on macOS                                            |

## Requirements

- macOS
- Node **24.22.1** or later (see [`.nvmrc`](.nvmrc))
- Xcode Command Line Tools, for `clang`: `xcode-select --install`

## Quick start

```sh
npm install
npm start
```

> **First time?** Practise on two fake drives before using real ones. See [Rehearsal](docs/rehearsal.md).

## Scripts

| Command                             | What it does                                                               |
| ----------------------------------- | -------------------------------------------------------------------------- |
| `npm start`                         | Build and open the app                                                     |
| `npm test`                          | Typecheck, build and run all tests (opens the app briefly)                 |
| `npm run typecheck`                 | Typecheck only                                                             |
| `npm run build`                     | Build the app and the native helper into `dist/`                           |
| `npm run rehearsal:create <folder>` | Make two fake drives, copying `<folder>` onto the fake Primary (only read) |
| `npm run rehearsal:app`             | Open the app against the fake drives                                       |
| `npm run rehearsal:remove`          | Eject the fake drives and delete everything the rehearsal made             |

## How it works

| Step          | What happens                                                                          |
| ------------- | ------------------------------------------------------------------------------------- |
| 1. **Pair**   | The first time only, pick which connected drive is the Primary and which the Replica  |
| 2. **Start**  | Set Exclusions, a folder limit or Deep verify, then **Compare**                       |
| 3. **Review** | Go through Copies, Anomalies, Moves and Deletions, approving each                     |
| 4. **Apply**  | Read the Summary, then the Replica is updated and every copy is verified              |
| 5. **Result** | See what was done, what wasn't and why, and what's in the Holding area                |

The full walkthrough is in [docs/how-it-works.md](docs/how-it-works.md).

Settings and logs live in `~/Library/Application Support/sync-drive/`.

## Project structure

```
src/
  engine/   comparison, Pairing, Safety stops and Update logic
  macos/    diskutil, remounting, item counts and the native copier
  app/      Electron main process, preload and React renderer
native/     C helper that copies a file with all its metadata
scripts/    rehearsal and benchmarking scripts
test/       unit, integration and end-to-end tests
docs/       walkthrough, rehearsal guide and ADRs
```

## Documentation

- [GLOSSARY.md](GLOSSARY.md): the vocabulary (Primary, Replica, Pairing, Holding area…)
- [docs/how-it-works.md](docs/how-it-works.md): the full step-by-step walkthrough
- [docs/rehearsal.md](docs/rehearsal.md): practising on fake drives
- [docs/adr/](docs/adr/): the decisions behind the design, and why
