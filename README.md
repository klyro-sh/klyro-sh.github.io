# klyro-sh.github.io

The website for Klyro, served at [klyro.sh](https://klyro.sh).

It is an [Astro](https://astro.build) site built by [Zuke](https://zuke.build)
(see [`build.ts`](./build.ts)). The `./zuke` launcher uses Node 26 or newer from
your `PATH`, or downloads a pinned, checksum-verified Node once.

```bash
./zuke            # install, sync from Klyro, type-check, build into dist/, check links
./zuke dev        # start the dev server with hot reload
./zuke preview    # build, then serve dist/ locally
./zuke --list     # list every target
```

On Windows, use `./zuke.ps1` instead.

## Where the docs come from

The pages under `/docs/` are not written here. Each build runs
[`scripts/sync.mjs`](./scripts/sync.mjs), which clones
[klyro-sh/klyro](https://github.com/klyro-sh/klyro) and writes `src/generated/`
(ignored by git):

| Page | Source in Klyro |
| --- | --- |
| Guides | `README.md`, `SECURITY.md` and `docs/`, placed by [`scripts/docs-map.mjs`](./scripts/docs-map.mjs) |
| Commands | the command definitions in `src/cli.ts` |
| Settings | `src/web/shared-settings-help.ts` |
| HTTP API | `api/openapi.json` |
| Changelog | `changes/`, dated by the commit that added each entry |

To change a docs page, change it in Klyro. A new README section or file in
`docs/` gets a page under "More" by itself; give it a place in `docs-map.mjs`.
If Klyro removes something the map names, the build fails and says what.

To build from a local checkout of Klyro:

```bash
KLYRO_DIR=../klyro ./zuke dev
```

## Deployment

Every push to `main` is built with `./zuke build` and published to GitHub Pages
by [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml). Pull
requests run the same build as a check
([`.github/workflows/pr.yml`](./.github/workflows/pr.yml)).

The same workflow runs every day, which brings in what changed in Klyro. Run it
by hand from the Actions tab to publish sooner. GitHub pauses scheduled
workflows after 60 days without activity in a public repository; the Actions tab
then offers to turn this one on again.

In the repository's **Settings → Pages**, the source must be **GitHub Actions**
and the custom domain `klyro.sh`.
