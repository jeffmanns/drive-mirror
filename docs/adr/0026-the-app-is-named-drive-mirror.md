# The app is named Drive Mirror

The app was called sync-drive. That name suggests two-way syncing, but the app only makes the Replica an exact, verified copy of the Primary, and never writes to the Primary. #74 renames it **Drive Mirror**. The owner settled the names and the rules below in that ticket.

## The decision

- **The name is Drive Mirror** wherever a person reads it: the window, the menu bar, the Dock, messages, the Update log, the Holding area's `READ ME.txt`, and the docs. The name does not make "mirror" a word for the Replica or an Update: the glossary still avoids it for both. The slug is `drive-mirror`, for the package, the repo (`jeffmanns/drive-mirror`) and anything else that needs one. Identifiers in code are `driveMirror`, `DriveMirror` and `DRIVE_MIRROR_`.
- **ADRs 0001 to 0025 keep the name sync-drive**, file names included. They are a record of what was decided at the time. Where they name sync-drive, read Drive Mirror. In particular, the paths ADR 0004 gives for the Pairing and ADR 0019 gives for the last-updated marker and the Update logs now use the new names below.
- **Nothing is kept from the old name.** There are no constants for the old names, no fallbacks and no migration code. This is safe because no Update had ever run when the app was renamed: the owner had only run the benchmark, which writes nothing to the drives. So no Replica holds a folder or file with an old name, and no Update logs exist on the Mac.
- **The app's own items on the Replica** are now:

  | Was | Now |
  |---|---|
  | `sync-drive Holding Area` | `Drive Mirror Holding Area` |
  | `.sync-drive-incoming` | `.drive-mirror-incoming` |
  | `.sync-drive-last-updated` | `.drive-mirror-last-updated` |

  ADR 0007 (a Primary holding one of these names, in any letter case, stops the comparison) applies to the new names. The date in the Holding area's `READ ME.txt` is read only from the current wording; the older wording "by the sync-drive Update on" is no longer accepted, as no Holding area was ever written with it.
- **The list of the app's own items is in `src/engine/drive-mirror-items.ts`** (`isDriveMirrorItem`). ADR 0007 names an older path for it, `src/engine/sync-drive-folders.ts`; any new item the app keeps on the Replica goes in the current file.
- **The app's folder on the Mac is `~/Library/Application Support/Drive Mirror/`.** The app sets its name to Drive Mirror (`productName` and `app.setName`), so the menu bar, the Dock and that folder agree, and Electron's own data goes in the same folder as the Pairing, the Exclusions, the Solid-state marks and the Update logs. The rehearsal's folder is `~/Library/Application Support/drive-mirror-rehearsal/`.
- **The developer environment variables are `DRIVE_MIRROR_PAIRING_FILE` and `DRIVE_MIRROR_REHEARSAL_FOLDER`**, with no fallback to the old ones.

## Considered Options

- **Reading the old names too, or moving old items to the new names:** it would add code that has nothing to act on, as no Replica holds the old names, and a fallback that would have to be kept and tested for good.
- **Keeping the old folder on the Mac:** the folder would not match the name in the menu bar and the Dock. Pairing again and setting the Solid-state mark again takes a minute.

## Consequences

- After the rename, the owner pairs the drives again, and sets the Solid-state mark again if the Replica needs one. Then the old `~/Library/Application Support/sync-drive/` folder can be deleted.
- Nothing on either drive needs changing.
- `git grep -i -E "sync[-_ ]?drive"` finds the old name only in the ADRs, and in the code `async drivesChanged`, which only looks like it.
