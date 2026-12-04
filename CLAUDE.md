# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

slopgelost.nl: a satirical Dutch web-agency site. Static HTML/CSS/vanilla JS, no build step, no package manager, no tests, no linter. Edit files by hand and open them in a browser (or serve the directory, e.g. `python3 -m http.server`). All copy is Dutch.

`PRODUCT.md` (audience, voice, principles) and `DESIGN.md` (colors per page, type, components, motion) are the source of truth for content and look. Read them before changing copy or styling. `.impeccable/` holds design-process artifacts (brief, mocks, review); it is not shipped.

## Content rules (easy to break)

- Never mention AI, LLMs, ChatGPT, models, prompts, "generated", etc. The joke is that the agency never says how it works; copy only alludes.
- All clients, people and numbers are fictional; never use real companies or people.
- Forms are fake: submitting must show a satirical response and never send or store data (CSP also enforces `form-action 'none'`).
- Voice: smooth overconfident agency-speak with tells that leak through, increasingly unhinged with depth.

## Architecture

- Seven pages at the repo root: `index.html` (home), `diensten`, `cases`, `werkwijze`, `contact`, `team`, and `perskit` (logo/gif downloads, linked only from the footer, not in the tracklist). Each is a standalone HTML file that shares one stylesheet (`assets/site.css`) and one script (`assets/site.js`). There is no templating, so the shared chrome (cover header, tracklist nav, footer, head tags) is duplicated in every page; a change to it must be made in all seven files.
- Each page sets `<body data-page="...">`. The CSS and JS key off this to apply the page's ground color and page-specific components (home "press" mini-site, diensten stack, cases 404→405, werkwijze "knop", contact coupon/postmark, team portrait). Sections in `site.css` are marked with `/* ---------- ... ---------- */` comments, and per-page blocks are grouped by page name.
- Theming is via CSS custom properties (`--fg`, `--rule`, ground color) per page; see the tables in `DESIGN.md`. A new page needs a new ground and must pass the contrast rules there (relief white only for large display type).
- Navigation is the "tracklist". Visited pages are tracked in `localStorage` key `sg-played`.
- Page transitions use cross-document view transitions (new ground floods as a circle from the tracklist corner). All motion must be disabled under `prefers-reduced-motion`; the home re-pressing animation also pauses when the tab is hidden.
- Fonts (Bagel Fat One, Jost) are self-hosted in `assets/fonts` as woff2; do not add external font or script requests, the CSP blocks them.

## Deployment

`build.sh` turns the source into `dist/` and is the only build step; every host uses it.

- Source pages link to `cases.html` and `assets/...` so they open straight from disk. `build.sh` rewrites page links to `/cases` (and `index.html` to `/`), asset paths to absolute `/assets/...`, and appends `?v=<build id>` to css/js/png/webp/svg/mp3 references (build id = commit SHA on Cloudflare, else random; override with `BUILD_ID=`). Fonts are not stamped, because the preload must match the CSS `url()`. It also writes `dist/404.html` (a noindex copy of the home page) and fails if any `.html` link or relative asset path is left.
- **Cloudflare (production):** Workers with static assets, configured in `wrangler.jsonc` (`html_handling: auto-trailing-slash` gives `/cases` and redirects `/cases.html`; `not_found_handling: 404-page`). Build command `sh build.sh`, deploy command `npx wrangler deploy`. Headers live in `_headers` and redirects in `_redirects`; keep the CSP there in sync with `nginx.conf`.
- **Docker (optional, self-hosting):** `docker build -t slopgelost . && docker run --rm -p 8080:80 slopgelost`. A multi-stage build runs `build.sh`, then `nginx:1.27-alpine` serves `dist/` with `nginx.conf`. That config serves `/cases` from `cases.html`, 301-redirects `/x.html` to `/x` and `/index(.html)` to `/`, returns `404.html` with status 404, and sets the same CSP and cache headers as `_headers`. HTML is `no-cache`; css/js and fonts are immutable for a year.
- A new top-level file that must ship has to be added to the `cp` line in `build.sh` (and the `COPY` line in the `Dockerfile`).
- SEO lives in each page's `<head>`: title, description, canonical (`https://slopgelost.nl/<page>` without `.html`, home is `/`), Open Graph/Twitter tags pointing at `assets/og/<page>.png` (1200×630), and a JSON-LD block. A new page needs all of these plus an entry in `sitemap.xml`.
