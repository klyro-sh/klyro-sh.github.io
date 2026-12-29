---
title: "How it works"
group: "Get started"
order: 30
source: "README.md"
---
An objective is a **track** in your tracker, and the steps towards it are its **tickets**. One ticket becomes one **change** on your code host. With GitHub, a track is a parent issue, its tickets are the sub-issues, a ticket's status is one `klyro:*` label, and a change is a pull request.

```mermaid
flowchart LR
  I["Track: your objective<br/>split into tickets"] --> M["Manager session<br/>writes and reviews briefs"]
  M -->|ready tickets| R["Runner<br/>every 15 min by default"]
  R -->|claims, starts| W["Worker session<br/>one ticket, one change"]
  W -->|change + quality gate| C["Clerk<br/>every 10 min"]
  C -->|green, approved, settled| G["Merged"]
  C -->|events| M
  M -.->|questions| D["Decision inbox"]
  D -.->|signed answers| M
  C -->|at most hourly| J["Janitor"]
```

| Piece | Runs as | Job |
| --- | --- | --- |
| `klyro` CLI | on demand | One binary for every command: tracks, tickets, sessions, the inbox, settings, install, update, doctor. |
| Runner | scheduled, every 15 minutes (`runner.intervalMinutes`) | Claims the top startable ticket of each active track and starts its worker. With nothing startable it exits, no model call made. |
| Clerk | scheduled, every 10 minutes | Follows each change and its CI, merges what is green, approved and settled, writes events for managers, keeps the ready floor, and runs the janitor at most hourly. |
| Manager | An AI session under tmux, one per track | Writes each ticket's brief, has it fact-checked and reviewed, answers its workers, asks you through the inbox. |
| Worker | An AI session under tmux, one per ticket | Delivers the ticket as one change in its own git worktree, inside a sandbox, and works through review findings. |
| Decision inbox and web app | kept running (`klyro inbox serve`) | The local web app, on `http://localhost:6767`: the Inbox, where decisions wait, and the Board, Sessions, Shipped, Memory, Environments, System and Settings. |
| Janitor | after a clerk run, at most hourly | Removes what workers leave behind: worktrees, finished branches, session files and Klyro's own Docker resources. Closes old findings that only one session saw. |
| Session plugin | inside every session | Klyro's rules, skills, helper agents and the guard hooks. |
