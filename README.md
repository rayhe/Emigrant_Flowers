# Flowers of the Emigrant Wilderness

A photographic field guide to the wildflowers of the Emigrant Wilderness (Stanislaus National Forest, Sierra Nevada, CA), gathered along the **Big Sam 50-Miler** loop: Kennedy Meadows → Relief Reservoir → Buck & Emigrant Lakes → Brown Bear Pass → return.

Photographs by **Brent Brown**.

**[View the site](https://ryeruva.github.io/Emigrant_Flowers/)**

## What's here

- **167 wildflower/plant photos**, each identified to species or genus via the [PlantNet API](https://my.plantnet.org/) and cross-checked by eye against known Sierra Nevada ranges.
- A **clickable masonry gallery** — every photo opens a detail panel with common name, scientific name, family, ID confidence, elevation, and field notes.
- An **interactive trail map** (Leaflet + OpenTopoMap) plotting every photo's real GPS location from its EXIF data, colored by elevation zone:
  - **Z1** — Montane forest & trailhead (~6,300–7,500 ft)
  - **Z2** — Subalpine lakes & meadows (~8,000–9,000 ft)
  - **Z3** — High / alpine-volcanic (~9,000–9,700 ft)

## Data

All data lives in [`data.json`](data.json) — one record per photo with species info and coordinates. No build step; it's a static site (`index.html` + `styles.css` + `app.js`) that fetches `data.json` on load.

Identifications are best-effort from field photographs, not a substitute for a regional flora. Confidence ratings: **High** = diagnostic features clear, **Medium** = genus secure but species inferred, **Low** = tentative.

**Safety:** red elderberry (*Sambucus racemosa*) is not safe raw, corn lily (*Veratrum californicum*) is highly toxic, and wolf lichen (*Letharia vulpina*) is poisonous. For appreciation and identification, not foraging.
