---
title: "Providers"
group: "AI, tracker and code host"
order: 210
source: "README.md"
---
Klyro reaches the outside world through three kinds of provider, each behind its own interface.
The pipeline, the decision inbox and the safety rules are Klyro's own; a provider plugs in underneath them.

The interfaces are in place, and the list of implementations is still short.
GitHub Issues is the default tracker, and Linear an optional one.
GitHub is the only code host today.
Claude Code runs the sessions by default; Codex CLI can answer the decision inbox's blind pick, run a read-only helper agent, such as the code reviewer, and, as a preview no real Codex has run, run workers.
A local model can answer one-shot prompts.
OpenCode can answer the blind pick and run a read-only helper agent with your own API key; no real OpenCode has run either.

| Provider | What it does | Ships today | Add one |
| --- | --- | --- | --- |
| AI runtime | Runs the sessions, their helper agents and one-shot model calls. | [Claude Code](/docs/runtimes/claude-code/), [Codex CLI](/docs/runtimes/codex/) for the blind pick, read-only helpers and, as a preview, workers (all three also on a local model), [Local Pi](/docs/runtimes/local-pi/) for one-shot prompts, and [OpenCode](/docs/runtimes/opencode/) for the blind pick and read-only helpers with your own API key | [docs/runtimes.md](/docs/add-a-runtime/) |
| Tracker | Holds the tracks and their tickets. | GitHub Issues (default), [Linear](/docs/providers/#linear-tracker-adapter) (optional) | [docs/providers.md](/docs/add-a-provider/) |
| Code host | Holds the branches, changes, checks and reviews. | GitHub | [docs/providers.md](/docs/add-a-provider/) |

GitHub tracks always work, and `providers.tracker` set to `linear` turns on Linear tracks beside them.
The code host is chosen per repo with `providers.codeHost` and `providers.repoCodeHosts`.
A role can run on its own runtime: set `sessions.<role>.runtime`.
The manager and the triage need Claude Code.
A worker can also run on Codex CLI (`sessions.worker.runtime`, with `sessions.worker.allowPreviewRuntime` on), as a preview written from Codex's source that no real Codex has run, and so can a read-only helper (`sessions.agentRuntimes.<name>`), which is no preview.
What either reads goes to your Codex provider, or to a [model server on your own machine](/docs/runtimes/codex/#use-a-model-on-your-own-machine) once you set one.
[A worker on such a server](/docs/runtimes/codex/#let-a-worker-run-on-your-own-model) is a preview too, which nobody has tried with a real server.
[Mix AI runtimes](/docs/runtimes/mixing/) shows one combination of them from start to end.
Manager and triage sessions on local models are planned in [klyro-sh/klyro#272](https://github.com/klyro-sh/klyro/issues/272) and not supported yet.

[SPEC.md "Providers"](https://github.com/klyro-sh/klyro/blob/main/SPEC.md#providers) describes what each provider does and where it is chosen.

## Linear tracker adapter

Set the Linear API key, then connect one team and the GitHub repo its tickets are worked on in:

```sh
klyro linear key set
klyro linear connect APP owner/app
```

`klyro linear teams` lists the teams the key can read.
`connect` takes a team's prefix or id, tests it, and saves the mapping and the tracker together.
It asks first when that replaces another mapping or stops a registered track.
`klyro linear disconnect` turns the tracker back to `github`; the mapping and the key stay.

On Klyro's Mac, the web app does the same under Settings > General > Providers, signed with your passkey: set the key in the row "Linear API key", then pick a team and a repo in the row "Linear connection", test them and save.
In the terminal, `klyro linear key set` asks for it without showing it, or reads it from standard input.
`klyro linear key status` says whether a usable key is set, and `klyro linear key remove` removes it.

To write the mapping by hand instead, put one like the following in `config.json` in the Klyro config directory:

```json
{"providers":{"tracker":"linear","linear":{"workspace":"example","prefix":"APP","team":"11111111-1111-4111-8111-111111111111","repo":"owner/app"}}}
```

Try `klyro track show linear:example:owner/app:APP-123` to read a parent without enrolling it.
Use Backlog, Todo, In Progress, In Review and Done workflow states.
Holds and merge approval use Klyro labels.
Review receipts cover the last body written through this adapter and its document revision.
An unknown editor requires review.

Connect the mapped repository through Linear’s GitHub integration and run `klyro doctor`.
Register the parent with `klyro track add linear:example:owner/app:APP-123`.
Include `Fixes APP-124` for its child in the GitHub PR description and verify that the PR appears on the Linear issue.
Klyro takes the PRs Linear attached to the issue and reads their reviews, CI and merge status from GitHub.
Only your own PR whose title or body closes the issue counts: a closing word and the id, such as `Fixes APP-124`.
"Part of APP-124" does not, but "does not fix APP-124" does: like GitHub, Klyro reads no negation.
Klyro ignores PRs by others and from forks.
It refuses an open PR that is linked to another Linear issue or also closes a GitHub issue, and tells the track's manager why.
