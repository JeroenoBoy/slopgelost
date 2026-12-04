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

Docker image on `nginx:1.27-alpine` serving the static files:

```
docker build -t slopgelost .
docker run --rm -p 8080:80 slopgelost
```

- SEO lives in each page's `<head>`: title, description, canonical (`https://slopgelost.nl/<page>` without `.html`, home is `/`), Open Graph/Twitter tags pointing at `assets/og/<page>.png` (1200×630), and a JSON-LD block. A new page needs all of these plus an entry in `sitemap.xml`.
- The `Dockerfile` copies only `*.html`, `robots.txt`, `sitemap.xml`, `favicon.ico` and `assets/`; docs and `.impeccable` stay out. A new top-level file type must be added to the `COPY` lines.
- URLs have no `.html`. In the source, pages link to `cases.html` so files open locally; the Docker build rewrites those links to `/cases` and `index.html` to `/`. `nginx.conf` serves `/cases` from `cases.html`, 301-redirects `/x.html` → `/x` and `/index(.html)` → `/`, sets a strict CSP (`default-src 'self'`, `script-src 'self'`, `style-src 'self' 'unsafe-inline'`, no inline scripts), and the headers are repeated inside the `.html` location because nginx `add_header` in a nested location drops inherited ones. Keep both copies in sync when changing the CSP.
- Cache busting happens only in the Docker build: a `RUN` step appends `?v=<random id>` to every `assets/*.{css,js,png,webp,svg}` reference in the HTML (override with `--build-arg BUILD_ID=...`). Source files keep plain URLs, so local editing needs no build. Fonts are not stamped (the preload must match the CSS `url()`). nginx caches CSS/JS and fonts for a year (immutable); HTML is `no-cache`.
