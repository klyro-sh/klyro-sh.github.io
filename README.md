# klyro-sh.github.io

The website for Klyro, served at [klyro.sh](https://klyro.sh).

It is an [Astro](https://astro.build) site built by [Zuke](https://zuke.build)
(see [`build.ts`](./build.ts)). The `./zuke` launcher uses Node 26 or newer from
your `PATH`, or downloads a pinned, checksum-verified Node once.

```bash
./zuke            # install, type-check, build into dist/, check links
./zuke dev        # start the dev server with hot reload
./zuke preview    # build, then serve dist/ locally
./zuke --list     # list every target
```

On Windows, use `./zuke.ps1` instead.

## Where the docs come from

The pages under `/docs/` are not written here. Every push to `main` in
[klyro-sh/klyro](https://github.com/klyro-sh/klyro) runs its `syncWebsite`
target, which writes `src/generated/` and opens a pull request here from the
`klyro-sync` branch. It merges itself once "Build the site" passes, and the merge
deploys. When the build rejects it, the pull request stays open with a red check;
the next push to Klyro replaces what it holds.

| Page | Source in Klyro |
| --- | --- |
| Guides | `README.md`, `SECURITY.md` and `docs/` |
| Commands | the command definitions in `src/cli.ts` |
| Settings | `src/web/shared-settings-help.ts` |
| HTTP API | `api/openapi.json` |
| Changelog | `changes/`, dated by the commit that added each entry |

To change a docs page, change it in Klyro; `website/docs.ts` there says which
page goes where. To see a change here first, run `./zuke websiteDocs` in Klyro and
copy its `dist/website/` over `src/generated/`.

This needs two things on GitHub: the klyro-worker-bee App installed on this
repository, with write access to contents and pull requests, and "Build the site"
as a required check on `main`. Without the check the sync refuses to queue a merge.

## Deployment

Every push to `main` is built with `./zuke build` and published to GitHub Pages
by [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml). Pull
requests run the same build as a check
([`.github/workflows/pr.yml`](./.github/workflows/pr.yml)).

In the repository's **Settings → Pages**, the source must be **GitHub Actions**
and the custom domain `klyro.sh`.
