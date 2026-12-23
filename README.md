# MN Enterprises — Verified Product-Media Website (Preview)

**Business:** MN Enterprises | Owner: Abhishek Jaiswal | Vasai–Virar, Maharashtra | WhatsApp: +91 74481 06295.

## Live Site

- **Production (GitHub Pages):** https://abhishek232p.github.io/MN-ENTERPRISES/ (`gh-pages` branch)
- **Media audit board:** https://abhishek232p.github.io/MN-ENTERPRISES/media-map.html

## Run Locally

Open `index.html` by double-clicking in a browser. This is a static site (no build tooling/backend needed).

To preview with local HTTP instead, run `python -m http.server 8765` from this folder, then visit `http://localhost:8765`.

## Functionality

- Product search, category filters, A–Z sorting, 74 product detail views and image galleries.
- Quote list with quantities, per-product requirements and localStorage persistence.
- Customer name, contact, company, city and optional PIN, delivery timing and requirements.
- One encoded WhatsApp message to **+91 74481 06295**; customer must manually press Send.
- Responsive website and reduced-motion support; no backend or payment gateway.
- No fake pricing, stock, awards, reviews, exact technical ratings or authorized dealer claims.

## Media audit status

- Uploaded file `MN_Enterprises_Product_Images.zip` contained **174 JPEG images**, spanning products **01–60**.
- Products **01–54** have 3 images; **55–60** have 2.
- Earlier user-supplied PDF contributed **6 accepted single-image product-family references** (62, 63, 66, 69, 70, 74).
- **8** products lack an approved photograph (61, 64, 65, 67, 68, 71, 72, 73). They are intentionally labelled as awaiting verification rather than showing a wrong photo.
- Source JPEGs are preserved in `assets/originals/`; optimised WebP versions are used for the customer site. A web photo never loads from someone else's server.
- Uploaded images are **category reference imagery**, not proof of exact manufacturer, stock or permission to resell the photo.

Open `media-map.html` to inspect all 74 items at a glance, or `docs/PRODUCT-PHOTO-OVERVIEW.jpg` for the single-sheet preview.

**Publish decision: HOLD.** Replace missing images; review highlighted categories against original manufacturer SKUs; confirm you own/are licensed to reuse images; validate on Chrome/Edge/Safari mobile and verify WhatsApp delivery from actual phones. The current build is a working preview, not a certified, production-complete catalogue.

## Main files

- `index.html` — customer-facing website.
- `styles.css`, `app.js` — UI and behaviour.
- `data/catalog-data.js` — browser-ready products mapping.
- `data/products.json` — same content in open JSON format.
- `data/media-map.csv` — product → exact image filename → source → flagged QA status.
- `media-map.html` — visual audit board.
- `docs/QA-REPORT.md` — gaps and pre-publication checks.
- `docs/ASSET-PROVENANCE.md` — image provenance and usage rights.

## Technical reference checks

Selection fields and category distinctions were checked against NSK, SKF, KITO, Gates, Continental and Bauer coupling references. These are **engineering reference sources** only; they are not stock or commercial-relationship evidence. See `docs/TECHNICAL-SOURCES.md`.
