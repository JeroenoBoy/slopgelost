# Design

World: a 1960s French pop record sleeve. The agency is the act, the site is one record, every page is a single.

## Color

One flat saturated ground per page; near-black ink; warm white as the only relief.

| Page | Ground | Body text (`--fg`) | Relief (logo, h2) |
|---|---|---|---|
| home | `#ec5b0e` tangerine | `#1d1a17` ink | `#fffaf3` |
| diensten | `#0f9f98` turquoise | ink | `#fffaf3` |
| cases | `#d12a62` raspberry | `#fffaf3` | `#fffaf3` |
| werkwijze | `#f4c20d` lemon | ink | ink |
| contact | `#2347d6` cobalt | `#fffaf3` | `#fffaf3` |
| team | `#9b7bea` lilac | ink | `#fffaf3` |
| perskit | `#1d1a17` ink | `#fffaf3` | `#fffaf3` |
| 404 (`notfound`) | `#6cb4ee` sky | ink | ink |

Relief white is for large display type only (≥3:1). Small text always uses `--fg`. Rules: `--rule` = fg 35% into ground. A new page gets a new ground and must pass these checks.

## Type

- Display: **Bagel Fat One** (self-hosted, `assets/fonts`). Logo `clamp(3.4rem, 11vw, 9.5rem)`, section heads `--step-3`.
- Everything set: **Jost** variable. h1 700 at `--step-3`, body 1.0625rem/1.55, tabular numerals for catalogue numbers, durations, prices.

## Logo

Green "verified" badge (`#16a34a` disc, paper ring and tick) before the lowercase Bagel Fat One wordmark. In the header it is inline SVG plus live text; `assets/slopgelost-logo.svg` is the standalone version with outlined glyphs (ink wordmark, transparent background).

## Components

- **Cover** (first viewport): logo across the top, catalogue line under a 2px ink rule (`SG-00x · track · speelduur`), square portrait left, single title + lede + pill right, tracklist bottom right.
- **Tracklist** = the navigation. Numbered rows with hairline rules and durations. Current page: bold with a dot; visited pages: tinted (localStorage `sg-played`).
- **Portrait**: square, cropped, printed warm (halftone + warm multiply overlay), soft shadow. Content per page: the re-pressing mini website (home), page stack, 404→405, De Knop, postmark, a face.
- **Liner notes** (back of the sleeve): `.note` grid, 4/7 columns, display h2 left, body right, max 64ch.
- **Credits list**: term, dotted leader, value.
- **Pill**: paper fill, 2px ink border, fully rounded; on hover it turns ink.
- **Label (footer)**: `sg` mark, colophon, and on the right "Gehost door" + the Antsloppic ant and `ANTSLOPP\C` wordmark in `currentColor`, linking to antsloppic.com.
- **Coupon**: dashed 3px border, scissors, a slightly darker ground.

## Motion

- Page change: the next page's ground floods in as a circle from where you clicked (560ms, a scaled circle; a growing clip-path in Firefox). The new page holds its cover back until fonts are loaded and two frames have passed, then fades it up (520ms, staggered 40ms).
- Home portrait re-presses every 2.6s, with a pause control. Stops under reduced motion and when the tab is hidden.
- All motion is off under `prefers-reduced-motion`.
