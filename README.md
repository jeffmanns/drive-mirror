# Drive Mirror

[![CI](https://github.com/jeffmanns/drive-mirror/actions/workflows/ci.yml/badge.svg)](https://github.com/jeffmanns/drive-mirror/actions/workflows/ci.yml)

> Keep the **Replica** an exact, verified copy of the **Primary**. Nothing changes until you approve it.

A personal macOS desktop app that compares the external drive you use every day (the **Primary**) against the drive that keeps a copy of it (the **Replica**). It shows you every difference, and brings the Replica up to date once you approve.

## Safety guarantees

- 🔒 **The Primary is never written to.** It is remounted read-only for every Update ([ADR 0013](docs/adr/0013-the-primary-is-remounted-read-only-for-each-update.md)).
- ✅ **Every copy is verified.** Its SHA-256 checksum is compared with the Primary's, reading the copy back from the Replica itself ([ADR 0010](docs/adr/0010-copies-verified-by-sha-256.md)). A copy stored compressed can only be read back through memory, and is listed in the Update log ([ADR 0021](docs/adr/0021-copies-are-read-back-from-the-drive.md)).
- 🗂 **Deletions can be undone until the next one.** Files no longer on the Primary are moved into the **Holding area** on the Replica. They stay there until the next Update whose deletions are approved, which deletes them for good ([ADR 0006](docs/adr/0006-when-the-holding-area-is-emptied.md)).
- 🛑 **Safety stop.** When the deletions are a large part of the Replica, the comparison goes no further, to any Approval, until you type the number of deletions. See **Safety stop** in the [glossary](GLOSSARY.md) and [ADR 0008](docs/adr/0008-safety-stops.md) for the limits.
- 🧾 **Nothing happens without approval.** Copies, Moves and Deletions each have their own Approval, and a Summary says exactly what will happen first.
- 🧱 **No half-written files.** Copies are written under a temporary name and renamed into place only when complete.

## Features

- **Quick compare** (size and modification date) or **Deep verify** (full checksums on both drives)
- Moved files are detected and **renamed** on the Replica rather than copied again
- **Exclusions**, and a **Folder limit** that keeps a comparison and its Update inside one folder
- Reads and copies several files at once on solid-state drives, and one at a time on spinning disks. A drive whose kind macOS can't tell gets one at a time, unless you give it a **Solid-state mark** on Start
- Copies keep dates, Finder tags, extended attributes, permissions and flags
- Drives are recognised by **Volume ID**, so renaming a drive doesn't matter
- A plain-text **Update log** of every Update, kept on the Mac

## Tech stack

| Layer         | Technology                                                         |
| ------------- | ------------------------------------------------------------------ |
| Desktop shell | [Electron](https://www.electronjs.org/) 45                         |
| UI            | [React](https://react.dev/) 19                                     |
| Language      | [TypeScript](https://www.typescriptlang.org/) 7                    |
| Bundler       | [esbuild](https://esbuild.github.io/)                              |
| Native helper | C (built with `clang`), copies files with all their metadata       |
| Tests         | Node's built-in test runner on Electron, `playwright-core` for end-to-end |
| CI            | GitHub Actions on macOS                                            |

## Requirements

- macOS
- Node **24.22.1** or later ([`.nvmrc`](.nvmrc) pins 24.22.3). The app and the tests run on the Node bundled with Electron ([ADR 0009](docs/adr/0009-electron-desktop-app-replaces-the-cli.md)).
- Xcode Command Line Tools: `xcode-select --install`. Their `clang` builds the small native helper that Update copies files with ([ADR 0005](docs/adr/0005-copying-with-all-metadata.md)).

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

| Step                 | What happens                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| 1. **Pairing**       | The first time only, choose which of the two connected drives is the Primary                     |
| 2. **Start**         | Set Exclusions, a Folder limit or Deep verify, then click **Compare**                            |
| 3. **Comparing**     | Both drives are read. Nothing is written to either                                               |
| 4. **Review**        | Approve the Copies, Moves and Deletions, and choose what to do with each content mismatch        |
| 5. **Summary**       | See exactly what **Apply** will do. Nothing is written before Apply                              |
| 6. **Updating**      | The Replica is brought up to date, and each copy is checked against the Primary                  |
| 7. **Result**        | See what was done, what wasn't and why, and what's in the Holding area                           |

If the Safety stop applies, or the Replica lacks the free space for the copies, a Refusal screen comes before step 4.

The full walkthrough is in [docs/how-it-works.md](docs/how-it-works.md).

Settings and logs live in `~/Library/Application Support/Drive Mirror/`.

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
