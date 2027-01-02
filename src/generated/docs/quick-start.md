---
title: "Quick start"
group: "Get started"
order: 20
source: "README.md"
---
The wizard can do the first three steps for you; these are the same steps by hand, with GitHub as the tracker and code host.

1. Print a one-time code, then open the inbox and register your passkey with it.
   On a Mac this is Touch ID.
   The code works once, within 10 minutes.

   ```bash
   klyro identity code
   klyro inbox url
   ```

2. Pick a parent issue in a repo you can write to, give it one or two small sub-issues, and run it as a track.

   ```bash
   klyro track add owner/repo#123
   klyro track show owner/repo#123
   ```

3. Start the track's manager.
   It writes and reviews each ticket's brief and moves it to ready.

   ```bash
   klyro session start manager owner/repo#123
   klyro session list
   ```

   `klyro session attach <name>` opens a session in your terminal; detach with Ctrl-b d.
   The web app's Sessions page (`http://localhost:6767/sessions`) shows the same terminal in the browser, and you can type into it there.

4. The runner claims ready tickets every 15 minutes; `klyro config set runner.intervalMinutes 5` makes it 5.
   To skip the wait:

   ```bash
   klyro runner
   ```

Then watch the Board.
What needs you waits in the Inbox, and each change merges once the clerk finds it green, approved and settled.
