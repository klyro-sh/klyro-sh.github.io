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
