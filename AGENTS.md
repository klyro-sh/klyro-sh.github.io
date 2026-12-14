# AGENTS.md

The website for Klyro: an [Astro](https://astro.build) site whose build is
driven by [Zuke](https://zuke.build) ([`build.ts`](./build.ts)).

- Build and check with `./zuke build` (npm ci → astro check → astro build). This
  is exactly what CI runs, so it must pass before a change is pushed.
- Pages live in `src/pages/`, the shared HTML shell in `src/layouts/Base.astro`,
  and static files (logo, favicons, `CNAME`) in `public/`.
- `main` deploys to klyro.sh on every push. Check every change to rendered
  output in a browser, in light and dark mode, at desktop and phone widths.
