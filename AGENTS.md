# AGENTS.md

Guidance for coding agents working in this repository.

## What this is

Slopgelost (slopgelost.nl) is a satirical static website: a fictional Dutch web agency that "builds websites and fixes problems in websites", designed as a 1960s French pop record sleeve. All copy is Dutch. Read `PRODUCT.md` (purpose, audience, voice, principles) and `DESIGN.md` (colours per page, type, components, motion) before changing copy or visuals. `.impeccable/` holds design-process artifacts (brief, surface contract); it is not shipped. `README.md` has the folder layout.

## Build

```sh
perl tools/build.pl
```

That is the only command. It needs only core Perl: there is no package manager, test suite or linter. The build deletes and regenerates `dist/`, then checks the output. It exits non-zero if it finds any of:

- a broken internal link, a relative internal link, or one still ending in `.html`
- a forbidden word (see the content rules below)
- a `<form>` with an `action`
- an unfilled `{{placeholder}}`
- a page without exactly one `<h1>`
- an `<img>` without `alt`
- a missing canonical link
- a duplicate title or description

It warns about title and description lengths; keep warnings at zero. To check a change, run `nix run .#dev` (or rebuild and `python3 tools/serve.py`) and open the page; links are root-absolute, so opening the files directly from disk does not work. `dist/` is gitignored; never edit it by hand.

## Architecture

- `src/templates/layout.html` wraps every page: `<head>`, the cover header, `<main>` and the footer. `{{KEY}}` inserts a value, and `{{> name}}` inserts `src/templates/partials/<name>.html`. The partials are `logo` (tick in a box + wordmark with the falling t), `tracks` (the tracklist navigation) and `footer` (watermark, colophon, "Gehost door Antsloppic", GitHub, perskit). An unknown key fails the build.
- `src/pages/<name>.html` becomes `dist/<name>.html`, served at `/<name>` (no `.html`, no trailing slash). `index.html` is `/` and `404.html` is the error page. A page starts with meta lines shaped exactly `<!--KEY: value-->`, one per line:
  - `TITLE`, `DESC`: `<title>` and meta description. `SHARE`: the shorter title for link previews (`og:title`).
  - `PAGE`: the `data-page` value on `<body>`; CSS and JS key off it. `GROUND`: the page colour (also `theme-color` and the `<html>` background before CSS loads). Keep it equal to the page's token in `src/styles/10-tokens.css` and to `grounds` in `src/scripts/10-page-transitions.js`.
  - `INK`: `light` or `dark`, the page's text colour; picks the footer watermark. `CATNO`: catalogue number in the footer. `CUR`: which track gets `aria-current` (`diensten cases werkwijze contact team`, or `none`). `CRUMB`: breadcrumb label. `NOINDEX: 1`: only on `404.html`.
  - After the meta lines comes the inside of the cover (catalogue line, portrait, single), then a line `<!--MAIN-->`, then `<main>`. The logo and tracklist are added by the layout.
- **URLs have no `.html`.** In sources, link to the source file relative to the site root: `cases.html`, `index.html`, `assets/x.svg`. The build rewrites every internal `href`/`src` to its root-absolute public URL (`/cases`, `/`, `/assets/...`). Canonicals, sitemap and JSON-LD use the same clean URLs (`url_for()` / `clean_path()`). `/index`, `/index.html` and the old `.html` URLs redirect (301) through `dist/_redirects`; on hosts without it, `src/scripts/05-clean-urls.js` does the same from the 404 page. `tools/serve.py` serves `dist/` like production; `nix run` and `nix run .#dev` use it.
- Meta values are inserted mostly unescaped, so write them as HTML-safe text. Only `DESC` is escaped.
- `src/styles/*.css` are concatenated in filename order into `assets/site.css`:
  - `0x`: fonts
  - `1x`: tokens, including the per-page grounds
  - `2x`: base, page transitions
  - `3x`: shared components (cover and logo, pill, tracklist, portrait, liner notes, footer)
  - `5x`: one file per page
  - `9x`: responsive overrides and reduced motion
- `src/scripts/*.js` are concatenated the same way into `assets/site.js`. `00-core.js` starts Lenis smooth scrolling and puts shared helpers on `window.sg` (`reduced`, `page`, `nf`, `pick`, `todayCount`, `scrollToEl`, `scrollToTop`). Every other file is one self-contained IIFE for one feature, and it stops early when its page's elements are absent. `src/assets/arrive.js` is separate on purpose: it runs blocking in `<head>` (the CSP allows no inline scripts).
- `src/assets/` (fonts, audio, case screenshots, logos and watermarks, `og/*.png`, `icons/*.png`, `vendor/lenis`) is copied to `dist/assets/`, and `src/favicon.ico` to the root. The build then **fingerprints every asset** (`site.css` -> `site.<10-hex content hash>.css`) and rewrites references in HTML, CSS, `sitemap.xml` and `site.webmanifest`. In sources, always write the plain name (`assets/watermark.svg`). Do not build asset URLs in JS at runtime; the rewrite cannot see them.
- **SEO is generated, not hand-written.** The `{{SEO}}` slot receives the canonical link, robots meta, Open Graph/Twitter tags and a JSON-LD `@graph` (Organization, WebSite, WebPage, BreadcrumbList) from `seo()` in `tools/build.pl`, which also writes `sitemap.xml`, `robots.txt` and `site.webmanifest`. The domain is `$SITE`. `404.html` gets no canonical and stays out of the sitemap.
- Preview cards (`src/assets/og/<page>.png`, 1200x630, in the page's colours with its `SHARE` title) and app icons (`icons/icon-{180,192,512}.png`) are rendered by `tools/og.pl` with headless Chromium (`nix run .#og`) and committed. Re-run it after adding a page or changing a `SHARE` title or ground. A page without a card falls back to `og/index.png`.
- Hosting is Cloudflare Pages: build command `perl tools/build.pl`, output directory `dist`. The build writes `dist/_headers` (security headers and the CSP for every path, a one-year immutable cache for `/assets/*`) and `dist/_redirects`. The CSP lives in `$CSP` in `tools/build.pl`: `default-src 'self'`, no inline scripts, no external fonts or scripts.

## Rules that are easy to break

- **Never say how the agency works.** No AI, LLMs, ChatGPT, models, prompts, "gegenereerd" and the like, anywhere: copy, alt text, titles, file names people see. The copy only alludes. The build fails on the obvious words; the subtle ones are on you.
- All clients, people and numbers are fictional. Never use real companies or people. Antsloppic and regenbestellen.nl are sister satire sites, not real clients.
- Forms are fake: submitting shows a satirical reply and never sends or stores anything (no `action`, and the CSP sets `form-action 'none'`).
- Voice: smooth, overconfident Dutch agency-speak with tells that leak through, more unhinged the deeper you go. Name: Slopgelost, always one word (lowercase `slopgelost` in the logo).
- The "Check status." button on the contact reply is a rickroll to YouTube, in a new tab.
- The footer credits Antsloppic as host, with its ant and `ANTSLOPP\C` wordmark, linking to https://antsloppic.com. Antsloppic credits slopgelost in return with `watermark-light.svg`, copied from this repo's `src/assets/`.
- Every page has its own ground colour; a new page needs a new ground that passes the contrast rules in `DESIGN.md` (relief white only for large display type).
- The tracklist is the navigation. Visited tracks are tinted from `localStorage` key `sg-played`. `perskit` and `404` are not tracks: the perskit is linked only from the footer.
- Page change: the next page's ground floods in as a 200px circle scaled on the compositor from the click (`.flood` in `21-page-transitions.css`, `10-page-transitions.js`), pausing Lenis's rAF loop and the home press via `sg:leave` while transitioning. Keeping the pre-transform disc at 200px avoids Firefox's partial-prerender stutter on oversized layers while staying sharp and compositor-driven in all browsers. The incoming page holds its cover back (`html.arriving`, set by `arrive.js`) until fonts are loaded and two frames have passed, then fades it up (`html.arrived`). All motion must stop under `prefers-reduced-motion`; the home re-pressing also pauses when the tab is hidden.
