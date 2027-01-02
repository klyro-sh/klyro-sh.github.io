---
title: "The web app"
group: "Use Klyro"
order: 110
source: "README.md"
---
`klyro inbox serve` runs as a kept-alive job and serves a React app on `http://localhost:6767` (`inbox.port`). It answers only on the loopback address, and asks you to sign in with your passkey. The first sign-in of a passkey it does not know yet needs a code from `klyro identity code`, run in a terminal outside Klyro sessions. `klyro config set identity.signIn false` turns sign-in off, which lets any local program act as you.

| Place | What it shows |
| --- | --- |
| **Inbox** | Everything that needs you, beside the open one: questions, merges to approve, stuck sessions, sign-ins and failed setup checks. Answer or act there, and sign with your passkey when a decision needs it. |
| **Board** | A row per track with what is up next, building, in review and shipped, its manager and its options; on a phone, a track picker and the stages under each other. Each ticket opens beside the board with where it stands, its actions and its links. |
| **Sessions** | Every manager, worker and triage session by track, with what it does now. Open one to see its terminal, type into it, send it a message or stop it. |
| **Shipped** | Tickets merged in the last 7 days, by day. Open one to see what changed, its review, checks and size, and what comes next. |
| **Memory** | What sessions learned about each repository, and your own rulings. Search the facts, retire one that no longer holds, or add a ruling. |
| **Environments** | Which secrets workers may use, and where: named sets of secrets, each with its hosts, bound to a track or a repo, and the broker commands that use them: programs Klyro runs outside the sandbox with a secret. You sign what gives workers more with your passkey. Only on the localhost page. A worker on Claude Code with a track gets the secrets of its environment while `sessions.network.egressProxy` is on: it sees each secret's name, hosts and header, and a placeholder for its value. A worker runs a broker command with `klyro worker run`; until Klyro lists them for it, name the command and its arguments in the ticket. |
| **System** | Five tabs. **Health** has the setup checks with their fixes and what slows work down across your tracks, **Updates** what an update would bring and the button that installs it, **Improve** what slowed sessions down and the open findings, **Activity** who made each change, and **SBOMs** the newest package list of each repo's default branch, to download. |
| **Settings** | Track switches, away hours, time zone, session limits, safety, access, and each role's model, effort and prompt additions. A change waits until you press Save, and shows the CLI command it runs. |

On a phone the same app has a bar with Inbox, Board, Sessions and More, and More leads to the other places.

The same server exposes a versioned JSON API (`/api/v1`) with an OpenAPI document in [`api/openapi.json`](/docs/api/) and a live event stream, for clients such as a mobile app.
