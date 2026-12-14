# klyro-sh.github.io

The website for Klyro, served at [klyro.sh](https://klyro.sh).

It is an [Astro](https://astro.build) site built by [Zuke](https://zuke.build)
(see [`build.ts`](./build.ts)). The `./zuke` launcher uses Node 26 or newer from
your `PATH`, or downloads a pinned, checksum-verified Node once.

```bash
./zuke            # install deps, type-check and build into dist/
./zuke dev        # start the dev server with hot reload
./zuke preview    # build, then serve dist/ locally
./zuke --list     # list every target
```

On Windows, use `./zuke.ps1` instead.

## Deployment

Every push to `main` is built with `./zuke build` and published to GitHub Pages
by [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml). Pull
requests run the same build as a check
([`.github/workflows/pr.yml`](./.github/workflows/pr.yml)).

In the repository's **Settings → Pages**, the source must be **GitHub Actions**
and the custom domain `klyro.sh`.
