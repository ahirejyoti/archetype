# Archetype: website design inspiration & AI prompt library

A static site (HTML5, CSS3, vanilla JavaScript; no build step, no backend).

**Live site:** https://ahirejyoti.github.io/archetype/

[![Archetype homepage: the "Explore. Discover. Build." hero, search bar, library stats and a gallery of design previews](.github/screenshot.jpg)](https://ahirejyoti.github.io/archetype/)

## Run it
It's hosted on GitHub Pages from the `main` branch, so every push to `main` redeploys the live site within a minute or two.

To run it locally, open `index.html` in a browser. Alternatively, serve the folder with any static server (`npx serve .` or `python -m http.server`) so the clipboard API has a secure context. Copying still works over `file://` through a fallback.

## Pages
| Page | URL |
|---|---|
| Homepage | `index.html` |
| All designs / one category / favourites | `category.html?c=all`, `category.html?c=hero`, `category.html?c=favorites` |
| Design detail | `design.html?id=<design-id>` |
| Prompt library | `prompts.html` |

Filters, search and sorting are reflected in the URL (e.g. `category.html?c=all&style=Editorial&theme=dark&sort=popular`), so any view can be shared.

## Structure
```
css/   base.css (tokens, light/dark) · components.css · pages.css · mockups.css
js/core/     utils.js, store.js (favourites → localStorage)
js/data/     categories.js (19 categories, fonts, copy) · designs.js (109 designs) · photos.js (stock photos per design)
assets/photos/  68 CC0 stock photos for the e-commerce and restaurant designs (+ CREDITS.md)
js/render/   art.js (procedural SVG imagery) · mockup.js (48 layout archetypes) · prompt.js (prompt builder)
js/ui/       ui.js (header, mega menu, drawer, modals, toasts, search) · filters.js · card.js
js/pages/    home.js · category.js · design.js · library.js
```

## Adding a design
Add an entry to `RAW` in `js/data/designs.js`. Pick a `l` (layout) from `AR.Mockup.layouts`, a palette, a font pair and copy. The preview, the full-page and mobile views, the spec panels and the 13-section prompt are all generated from that entry.

Most imagery is original and procedurally generated. The 10 e-commerce and 3 restaurant designs use real CC0 (public-domain) photos from StockSnap.io, found through Openverse and listed in `assets/photos/CREDITS.md`. To give another design photos, add an entry keyed by its id to `js/data/photos.js`: slot 0 is the hero image, slots 1–4 the products/dishes, and each `n` becomes the product name. No third-party screenshots, logos or site source code are used.

## Design references
`refrance image/` holds the visual references used for the v2 refresh. The site never loads them, and they are git-ignored because they are third-party screenshots. Patterns taken from them:
- **"Shot" presentation**: every card and the design-page preview now float on a soft backdrop tinted from that design's own palette.
- **New layouts**: `showroom` (centred uppercase statement over a room scene with price tags; Furniture Store), `boutique` (centred wordmark, full-bleed campaign photo, tagged products; Fashion Store), `panel` (rounded gradient hero panel with an app window rising out of it; Marketing Platform), `bigword` (one giant word with a pill letter and 3D coins; Investing App).
- **Upgrades**: product cards gained a + add button and star rating; dashboards gained icon-tile KPI cards with sparklines and, on dark themes, a tick gauge; 3D orb heroes gained a faint grid backdrop.
