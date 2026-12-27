---
title: "Update Klyro"
group: "Use Klyro"
order: 150
source: "README.md"
---
```bash
klyro update
```

`klyro update` brings the clone up to date with the branch it tracks:

- It refuses to run if the clone has local changes or commits the remote does not have.
- It checks the new version out into a separate folder (`.klyro-update/`) and builds it there. If the build fails, nothing changes.
- If the build passes, it swaps the new `dist/` and `node_modules/` in. If the new version does not start, it puts the old one back.
- A `klyro` command that happens to start while the folders are being swapped waits for the swap to finish and runs again on the new version, instead of failing with `Cannot find module` or `Cannot find package`.
- Before the swap it makes the new `dist/bin.js` executable, so the `klyro` command keeps working; if it cannot, nothing changes.
- It waits until no runner or clerk run is in progress, and keeps new ones from starting while it swaps and re-installs.
- It runs `klyro install` again, which restarts the inbox and records the Node that ran the update. It then runs `klyro doctor`.

`klyro doctor` fetches the branch the clone tracks and warns when the clone is behind it, or when `dist/` was built from a different commit. `klyro update --force` rebuilds even when everything is current.

The re-install restarts the inbox. A `daily` job that is running at that moment is stopped; it does its work on its next hourly run.

If an update is interrupted in the middle of the swap (the Mac sleeps, or you press Ctrl-C), the old `dist/` or `node_modules/` may be left in `.klyro-previous/`, and `klyro` may not start. To recover:

1. Move each folder in `.klyro-previous/` back into the clone, replacing the one there.
2. Or delete `.klyro-previous/` and run `./zuke smoke` in the clone to build the checked-out commit.

`klyro update` refuses to run while `.klyro-previous/` holds anything, and says the same.

## Verify your install

```bash
klyro verify
```

`klyro verify` checks the clone Klyro runs from. It prints one line per check and exits with 1 if any check fails:

- `dependencies`: every package in `node_modules/` holds the files of the tarball that `package-lock.json` names by its hash, and nothing else is there.
- `signatures`: npm verifies the registry signatures of the installed packages.

It contacts the npm registry, and downloads the tarballs npm's cache does not hold (about 250 with an empty cache). It changes nothing in the clone. `--json` prints the result as JSON.

`klyro doctor` and System > Health (Installed packages) show the last result: whether it passed, when it ran, and whether the dependencies changed since. They never start a check, so run `klyro verify` again when you want a new one.

It does not check yet that the clone is a signed release, or that `dist/` matches what the release published. Those checks come later.
