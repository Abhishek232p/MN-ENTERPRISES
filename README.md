# MN Enterprises — Industrial Supply Website

**Business:** MN Enterprises | **Owner:** Abhishek Jaiswal | Vasai–Virar, Maharashtra  
**WhatsApp:** +91 74481 06295 | **Email:** abhishekjaiso25@gmail.com  
**Partnership:** Puja Enterprises, Old No. 91 / New No. 185, Thambu Chetty St, Mannady, George Town, Chennai, Tamil Nadu 600001 (`https://pujaenterprises.in.net`)

## Live Site

- **Production (GitHub Pages):** https://abhishek232p.github.io/MN-ENTERPRISES/ (`gh-pages` branch)
- **Media audit board:** https://abhishek232p.github.io/MN-ENTERPRISES/media-map.html

## Run Locally

Open `index.html` directly in a browser, or serve the folder over local HTTP (for example with Node/npx `serve` or a local static server) so ES/font loading behaves like GitHub Pages.

## Features

- Product search, category filters, A–Z sorting, and 74 product detail modals with image galleries.
- Quote list with quantities, per-product specifications, and `localStorage` persistence.
- Pre-filled WhatsApp enquiries (single product, quick summary, or full customer form) to **+91 74481 06295**, plus clickable email (`abhishekjaiso25@gmail.com`) and copy-message fallback.
- Highlighted Chennai partnership section (**Puja Enterprises**) with clickable phone, email, website, and Google Maps embed/directions.
- Minimal luxury WebGL particle footer (`THE JAISWAL LEGACY`) with mouse/touch scatter and reduced-motion support.
- Responsive Apple font stack (`SF Pro Display` / `SF Pro Text` with self-hosted `Inter` `.woff2` fallback) across mobile and desktop.

## Media Status

- **74 / 74** product lines display images on the live site:
  - Products **01–60**: 174 source JPEGs from `MN_Enterprises_Product_Images.zip` (converted to WebP in `assets/photos/`).
  - Products **62, 63, 66, 69, 70, 74**: 6 single-image references extracted from the supplied PDF.
  - Products **61, 64, 65, 67, 68, 71, 72, 73**: 8 studio-matched AI-generated product visuals (originals in `assets/generated/`, converted to WebP in `assets/photos/`).
- Source files and rights caveats are documented in [docs/ASSET-PROVENANCE.md](docs/ASSET-PROVENANCE.md). Replace generated or category-reference imagery with verified owned photographs when available.

## Main Files

- `index.html` — customer-facing site.
- `styles.css`, `app.js` — layout, Apple font stack, search/filter/quote logic.
- `footer-signature.js`, `assets/vendor/three-sig.min.js` — GPU particle signature footer.
- `assets/fonts/inter-400.woff2`, `inter-500.woff2`, `inter-600.woff2` — local fallback fonts.
- `data/catalog-data.js`, `data/products.json` — 74-product catalogue data.
- `data/media-map.csv`, `media-map.html` — image mapping audit board.
- `docs/ASSET-PROVENANCE.md`, `docs/QA-REPORT.md`, `docs/TECHNICAL-SOURCES.md` — provenance, QA, and reference notes.
