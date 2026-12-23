# MN Enterprises — publication review (23 Dec 2026)

## Scope

- Locked catalogue: **74 of 74 product names** mapped.
- Uploaded archive: **60 product families and 174 image files**, preserved unmodified in `assets/originals/`.
- Three supplied images: **54 categories**, two supplied images: **6 categories**.
- Additional user PDF references accepted as product-level visuals: **6 categories**.
- Products with no approved photograph: **8** (see list below).
- Browser testing: subject to environment administrator policy; do not describe as visually validated without running it in a real browser.
- Source files and optimized image files: local (no external hotlinks).
- Strict exact-byte duplicate test among web images: **0 duplicate groups**.
- Product data has no unverified stock, brand authorization, price or numeric ratings.

## Products requiring real verified photographs

- 61. PVC Green Suction Hose: The image ZIP ends before this product; its distinct green suction-hose photo is not supplied.
- 64. Rubber Hydraulic Hose: No product photo in the ZIP or matching PDF page.
- 65. Rubber PT Hose: PDF image looks like a blue plastic coiled hose; rubber PT identity is not visually established.
- 67. PVC Yellow Spray Hose: No product photo in the ZIP or matching PDF page.
- 68. Rubber Carbon Free Hose: PDF page is an illustrative cutaway, not a verified photograph of the supplied product.
- 71. PVC Water Stopper: PDF page shows an infrastructure scene rather than a clearly identifiable PVC waterstop profile.
- 72. PVC Hose Fittings: PDF image includes another vendor’s watermark; not suitable as a public product photo.
- 73. SS M6 Bolt Nut Clamp: No product photo in the ZIP or matching PDF page.

## Additional image review required

- 01. Angular Contact Bearings: Angle and raceway geometry cannot be confirmed from exterior photo alone.
- 09. Spherical Bearings: Confirm spherical roller configuration against the model designation.
- 13. Chain Pulley Blocks: Confirm chain-fall count, hook latch and product family from supplier specifications.
- 22. V-Belts & Belts: Image may resemble a synchronous/toothed belt rather than a classical V-belt; confirm before advertising a specific belt.
- 24. Gear Couplings: Some images resemble a flange/rigid coupling; exact gear coupling internals require supplier verification.
- 43. Claw Couplings: Air-line claw coupling profile must be confirmed against mating part.
- 45. Bauer Coupling Sets: Check lever-lock ball-and-socket geometry before assigning to an exact Bauer SKU.
- 55. Silicon High Temperature Hose: Source uses “Silicon”; standard material term is “silicone”. Confirm construction and temperature rating.

## Publication gate

**Not fully cleared for public publication.** Confirm right to display uploaded photos, replace the eight pending primary product photos, review visually flagged categories against exact make/model supplier sheets, test WhatsApp on real phones, and conduct browser/device/accessibility QA. The website itself is a functioning front-end preview; `Request quote` opens WhatsApp for user to send.

## Executed engineering checks (23 Dec 2026)

- `node --check app.js` — pass.
- Product schema: 74 products, continuous numbering and local media paths — pass.
- Archive asset checks: 174 original ZIP JPEGs, 180 active local WebPs (174 ZIP derivatives + 6 PDF references) — pass.
- Exact binary duplicates among active WebPs: none detected; perceptual image similarity does not establish product correctness.
- Image decode check for every active media entry — pass.
- HTTP server status for index, script, stylesheet, catalogue script, media, audit HTML, CSV — 200 OK.
- Simulated DOM smoke test: 74 cards rendered; item added to enquiry; required customer fields validated; WhatsApp URL includes selected product — pass.
- Full real Chromium interaction/render audit: blocked by environment policy; **not passed/verified**.
- Technical identification spot-checks against NSK, SKF, KITO, Gates, Continental and Bauer references completed at product-family level; individual manufacturer SKU matching remains unverified.
