---
title: "Installation"
group: "Get started"
order: 10
source: "README.md"
---
## Requirements

- macOS (launchd) or Linux (systemd user units)
- Node 26 or newer
- `git` and `tmux`
- `gitleaks`, for the quality gate's secret scan
- Optional: Tailscale, to reach Klyro from your phone

And what today's [providers](/docs/providers/) need:

- AI runtime: [Claude Code](/docs/runtimes/claude-code/) (`claude`) 2.1.314 or newer
- Tracker and code host: the GitHub CLI (`gh`), signed in with `gh auth login`

## Install

Clone the repo to where it will stay, then run the setup wizard.
The scheduled jobs run from this folder, so don't move or delete it.

```bash
git clone https://github.com/klyro-sh/klyro.git ~/klyro
cd ~/klyro
./zuke setup
```

The wizard builds Klyro, then goes through each step and asks before it changes anything:

1. **Tools:** `git`, the GitHub CLI (`gh`, signed in), `tmux`, Claude Code (`claude`) and `gitleaks`, which the quality gate runs.
   On macOS it offers to install the missing ones with Homebrew.
   A linked `klyro` needs Node 26 or newer on `PATH`.
2. **`klyro` on your `PATH`,** with `npm link`.
3. **Settings:** your time zone, how many workers may run at once, and a free port for the inbox page.
4. **Scheduled jobs** with `klyro install`, then a `klyro doctor` check.
5. **Your passkey,** registered on the inbox page with Touch ID.
   The page asks for a one-time code first; the wizard offers to print it with `klyro identity code`.
6. **A first track** (with GitHub, an issue whose sub-issues are its tickets) and its manager session.
7. **Your phone,** over Tailscale (optional).

Run `./zuke setup` again at any time: it skips what is already done.
On Linux, if `klyro install` warns that the jobs would stop when you log out, run `loginctl enable-linger $USER`.

### Without the wizard

With the [requirements](/docs/installation/#requirements) in place, from the clone:

1. Build it.
   The first run installs the dependencies.

   ```bash
   ./zuke smoke
   ```

2. Put `klyro` on your `PATH`.

   ```bash
   npm link
   ```

3. Schedule the jobs, then check the setup.

   ```bash
   klyro install
   klyro doctor
   ```

Run `klyro install` from the same shell setup you normally use.
The jobs keep that shell's `PATH` and the Node that ran the command.
