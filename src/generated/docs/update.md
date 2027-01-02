---
title: "Update Klyro"
group: "Use Klyro"
order: 150
source: "README.md"
---
```bash
klyro update
```

`klyro update` brings the clone up to date with the newest signed release, or with the branch it tracks if you chose that (see "Follow signed releases"):

- It refuses to run if the clone has local changes or commits the remote does not have.
- It checks the new version out into a separate folder (`.klyro-update/`) and builds it there.
  If the build fails, nothing changes.
- If the build passes, it swaps the new `dist/` and `node_modules/` in.
  If the new version does not start, it puts the old one back.
- A `klyro` command that happens to start while the folders are being swapped waits for the swap to finish and runs again on the new version, instead of failing with `Cannot find module` or `Cannot find package`.
- Before the swap it makes the new `dist/bin.js` executable, so the `klyro` command keeps working; if it cannot, nothing changes.
- It waits until no runner or clerk run is in progress, and keeps new ones from starting while it swaps and re-installs.
- It runs `klyro install` again, which restarts the inbox and records the Node that ran the update.
  It then runs `klyro doctor`.

`klyro doctor` fetches too, and warns when the clone is behind what it follows, or when `dist/` was built from a different commit.
`klyro update --force` rebuilds even when everything is current.

The re-install restarts the inbox.
A `daily` job that is running at that moment is stopped; it does its work on its next hourly run.

If an update is interrupted in the middle of the swap (the Mac sleeps, or you press Ctrl-C), the old `dist/` or `node_modules/` may be left in `.klyro-previous/`, and `klyro` may not start.
To recover:

1. Move each folder in `.klyro-previous/` back into the clone, replacing the one there.
2. Or delete `.klyro-previous/` and run `./zuke smoke` in the clone to build the checked-out commit.

`klyro update` refuses to run while `.klyro-previous/` holds anything, and says the same.

## Follow signed releases

Klyro updates to signed releases by default.
`updates.channel` says what every update follows: `klyro update`, System > Updates, auto update, the hourly check and `klyro doctor`.

- `release`, the default: only the newest release, a tag `vX.Y.Z` that its owner signed.
  Klyro checks the tag against `.github/allowed_signers` of the version you run, and builds exactly that commit.
  It never installs an older release, and never moves back.
- `branch`: each commit of the branch the clone tracks, as soon as it is merged.
  **Klyro checks no signatures there.**
  Choose it if you work on Klyro.

An install can be past the newest release: a fresh clone of `main`, or one that followed the branch until the update that made releases the default.
It stays where it is until the next release, and `klyro doctor` says `no signed release newer than` its commit.
To follow the branch instead:

```bash
klyro config set updates.channel branch
```

If your version already has the setting, you can run this before the update that changes the default, and nothing changes for you.
`klyro config set updates.channel release` goes back to releases.

On the Settings page the change needs your passkey.
If the config cannot be read, updates follow `release`, and `klyro update` tells you to repair the config.

What a check finds on `release`:

| Result | What it means | What to do |
| --- | --- | --- |
| A release is ready | A newer release has a good signature. | Install it with `klyro update` or in System > Updates. |
| No signed release newer than yours | Nothing to install, also when the branch has newer commits. | Wait for the next release, or set `updates.channel` to `branch`. |
| The release is refused | The newest tag fails a check. No lower one is taken instead. | Follow the message. A higher good release takes its place. |
| A tag differs from the remote's | The tag was changed on GitHub after your clone fetched it, or in your clone. | Compare it with the releases on GitHub, then follow the message. |
| The installed version lists no key to trust | Your version is older than the list of signers. | Run `klyro update` in a terminal. It prints the fingerprints and asks: answer yes only if they match ones you got from the owner another way. |
| The releases cannot be checked | A tool is missing or too old (git 2.34 and OpenSSH 8.2 or newer), or git cannot read the clone. | Follow the message. |

## Be reminded to release

If you sign Klyro's releases yourself, set `releaseReminder.repo` to the repository.
The Inbox then says when a release is due: `releaseReminder.afterDays` days (14) after the last one, or as soon as a security fix has merged.
With `releaseReminder.versionPullRequest` on, Klyro also opens the pull request that sets the new version, which you merge.
Both are off by default.
[docs/releasing.md](/docs/cut-a-release/#let-klyro-remind-you) has the details.

## Update by hand

When `klyro update` itself cannot run, move the clone yourself.
**This path checks no signature**, so check the release's tag first:

```bash
git fetch origin main
git fetch origin refs/tags/v1.2.3:refs/tags/v1.2.3
signers="$(mktemp)"
git show HEAD:.github/allowed_signers > "$signers"    # the list of the version you run
git -c gpg.ssh.allowedSignersFile="$signers" verify-tag v1.2.3
git cat-file tag v1.2.3 | head -4                       # what the signature is about
git rev-parse 'v1.2.3^{commit}'                       # the commit to move to
rm "$signers"
```

`verify-tag` must say `Good "git" signature`, and the four lines must be `object`, `type commit`, `tag v1.2.3` and `tagger`.
The signature does not cover the name you fetched the tag under, so another name there means another signed tag, such as an older release.
If anything differs, stop.
Then:

```bash
git merge --ff-only <commit>
./zuke smoke
klyro install    # only if your jobs are scheduled
```

## Verify your install

```bash
klyro verify
```

`klyro verify` checks the clone Klyro runs from.
It prints one line per check and exits with 1 if any check fails:

- `dependencies`: every package in `node_modules/` holds the files of the tarball that `package-lock.json` names by its hash, and nothing else is there.
- `signatures`: npm verifies the registry signatures of the installed packages.
- `release`: the clone is at a release tag signed by a key that `main` on the remote lists, no file of it is changed or missing, none is added but what git's ignore rules match (yours too), and `dist/` says it was built from that commit.
- `build`: every file in `dist/` is the one that release published.
  It downloads the release's list of file hashes from GitHub, and `gh` verifies that Klyro's release workflow made that list from the tag's commit.

When `release` passes, its line shows the signer's name and the fingerprint of their key.
**Compare that fingerprint with one you got another way**, not from this clone or its remote: a clone of another repository passes with that repository's key.

`release` fails when the clone is past the newest release, as a fresh clone of `main` is; the line says so, and the next signed release brings it back to one.
If you follow the branch (`updates.channel` is `branch`), the line is `skip release:`, and it does not change the exit code.
Without a release that passed, there is nothing to compare the build with, and the next line is `skip build:`.

`warn build:` means that files in `dist/` differ from the published ones; it names the first five and does not change the exit code.
Your install builds `dist/` itself, and the same commit does not have to give the same bytes on another platform or Node version, so a difference is a reason to look and not proof of a change.
[docs/releasing.md](/docs/cut-a-release/#check-a-release) says how to compare a build by hand.
`fail build:` means that the comparison could not be made, and says why.

It contacts the npm registry, and downloads the tarballs npm's cache does not hold (about 250 with an empty cache).
It also fetches the release tag and `main` from the clone's remote, so git may ask for your credentials.
The `build` check downloads from GitHub with `gh` and its sign-in.
It changes no file, branch, tag or index of the clone; in `.git` it leaves the objects it fetched, `FETCH_HEAD` and two refs under `refs/klyro-release/`.
`--json` prints the result as JSON.

`klyro doctor` and System > Health (Installed packages) show the last result: whether it passed, when it ran, and whether the dependencies or Klyro's build changed since, and whether the build differs from the published one.
A clone that is only past the newest release shows as a warning there, not as a failure.
They never start a check, so run `klyro verify` again when you want a new one.
