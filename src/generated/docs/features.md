---
title: "Features"
group: "Get started"
order: 40
source: "README.md"
---
- **Briefs that are checked before work starts.**
  A ticket moves to ready only after a read-only helper checks the brief's claims about the code and a second one reviews it.
  A worker refuses a brief that changed after that review.
- **A quality gate before merge.**
  Each change gets a secret scan and an independent security and code review, recorded as commit statuses the clerk requires.
- **Per-track switches.**
  Merge on green or ask first, require a passkey signature, require brief review, pause a track, set its ready floor: `klyro track set`, or the Settings page.
- **Decisions, not chat.**
  Each decision brings its evidence, two or three concrete options and a recommendation.
  For important ones, a fresh model that never saw the recommendation picks too, and you see both picks.
- **Away mode.**
  Sessions never ask in chat: every question waits in the inbox.
  While you are away, they are also told so and keep working on what does not need you.
- **Per-role tuning.**
  Set the AI runtime, model, effort, auto-compact threshold and, on Claude Code, Remote Control of the manager, the worker and the triage session, and the model of each helper agent, and add your own prompt text, from the Settings page or, for all but the runtime, `klyro role`.
- **A janitor.**
  No more hundreds of gigabytes of abandoned worktrees and `node_modules`.
  Anything with unpushed work is kept and listed instead.
- **Self-improvement.**
  Sessions log what slowed them down.
  Once a day, a triage session groups the entries by cause and opens fixes against Klyro itself.
  Type `/klyro:gripe <what went wrong>` in any session to report a problem yourself; the triage then starts within the hour.
- **Snapshots and a weekly scorecard.**
  Throughput, time per stage, decisions, and fixes that did not hold.
- **Remote control.**
  Read every view and answer decisions from your phone over Tailscale, with its own passkey.
