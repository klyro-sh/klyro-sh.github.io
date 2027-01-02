---
title: "Build and contribute"
group: "Contribute"
order: 410
source: "README.md"
---
The build is a [Zuke](https://github.com/zuke-build/zuke) build in `build.ts`.
The `./zuke` launcher needs nothing installed first: it uses Node 26 from `PATH` or downloads a pinned, checksum-verified one.

```bash
./zuke             # full check: audit, typecheck, test, compile, build the web app, smoke-test
./zuke test        # one target and what it depends on
./zuke --list      # every target
```

CI (`.github/workflows/ci.yml`) is generated from `build.ts`; running any target regenerates it, and CI fails when the committed file is stale.
It runs the full check on Ubuntu, and on macOS on `main` only, once Ubuntu passes; a failure on `main` files an issue.

There are no npm scripts.
To try the CLI from a checkout, run `./zuke compile` first, then `node dist/bin.js doctor`.
The compile step writes `dist/build.json` with the commit it built, which `klyro doctor` and `klyro update` read.

Before you open a pull request:

- Read [AGENTS.md](https://github.com/klyro-sh/klyro/blob/main/AGENTS.md) for the architecture, the code map and the rules every change follows, and [SPEC.md](https://github.com/klyro-sh/klyro/blob/main/SPEC.md) for what v1 is.
  A change beyond the spec updates it first.
- Add a changelog entry under [`changes/`](/docs/changelog/).
  CI fails a pull request without one, except Dependabot's.
- Keep `./zuke` green.
  Tests never call the real GitHub API, and never sleep for real.
