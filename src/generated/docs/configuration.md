---
title: "Configuration"
group: "Use Klyro"
order: 140
source: "README.md"
---
Settings live in `~/.config/klyro/config.json`, validated on every read.
State, events and logs live in `~/.local/state/klyro/`.
Both follow the XDG variables, and `KLYRO_CONFIG_DIR` and `KLYRO_STATE_DIR` override them.

```bash
klyro config show                                # every setting, defaults included
klyro config explain maxWorkingSessions           # what a setting does, its default, range and risk
klyro config set maxWorkingSessions 2
klyro track set owner/repo#123 autoMerge false
klyro track name owner/repo#123 "Portal"           # a short name; "" goes back to the one from the issue title
klyro role set worker model opus
```

The Settings page changes the same files through the same service, under a lock, and logs every change to `settings.log`.

`providers.tracker` set to `linear` turns on Linear tracks beside GitHub ones, and `providers.codeHost` chooses the default code host.
Both default to `github`.
`providers.repoCodeHosts` gives a repo its own code host, keyed by lowercase owner/repo.
`klyro doctor` lists the providers in use.

## A local model for one-shot prompts

Klyro can send one-shot prompts through [Pi](https://pi.dev) to a model on your own machine: Rec with Flint, or an OpenAI-compatible server such as Ollama or LM Studio.
Add one or both of these to your configuration, with a model id your server lists:

```json
{
  "runtimes": {
    "flint": { "kind": "local-pi", "local": { "server": "rec", "model": "flint" } },
    "desk": { "kind": "local-pi", "local": { "server": "openai-compatible", "baseUrl": "http://127.0.0.1:11434/v1", "model": "qwen2.5-coder:7b" } }
  }
}
```

Start the server, run `klyro doctor`, then ask:

```bash
printf '%s\n' 'Summarize this test failure ...' | klyro local-ask flint
```

`inbox.blindPickRuntime` can name such a runtime too.
Sessions and helper agents cannot run on one; Codex CLI can run a read-only helper and, as a preview, a worker on a [model on your own machine](/docs/runtimes/codex/#use-a-model-on-your-own-machine).
[docs/runtimes/local-pi.md](/docs/runtimes/local-pi/) has the setup, the limits and what each error means.
