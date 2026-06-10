# Migration Data Explorer

A single-page, zero-build static dashboard: an interactive D3 choropleth of
Europe showing international-migrant population shares and 2024 asylum
applications, a live extrapolated global counter, and a per-country detail
panel with an async Wikipedia snapshot.

Built to demonstrate the classic "interactive tracker site" architecture —
no framework, no bundler, no API keys. Deploys to Vercel as-is.

## How it works

| File | Role |
|---|---|
| `index.html` | Static skeleton: header + legend, counter banner, map panel, detail aside, footer |
| `styles.css` | Dark dashboard theme, CSS grid layout, radar-sweep animation, tooltip, skeleton states |
| `data.js` | Sets `window.EUROPE_DATA` — per-country stats + metadata/sources (plain `<script>`, no fetch needed) |
| `app.js` | All behavior (vanilla JS + D3 v7 + topojson-client from CDN) |
| `vercel.json` | Clean URLs + security headers (optional — the site is pure static) |

Techniques in `app.js`, in order:

1. **Intro overlay** — timed CSS-class toggles, removed entirely under
   `prefers-reduced-motion`.
2. **Live counter** — linear interpolation between two published UN DESA
   anchors (281M mid-2020 → 304M mid-2024), re-rendered every second. An
   estimate, labeled as such.
3. **Basemap** — `world-atlas@2/countries-50m.json` TopoJSON fetched from
   jsdelivr at runtime, decoded with `topojson.feature()`, filtered to Europe
   via an ISO-numeric → alpha-3 lookup table.
4. **Mainland trimming** — polygons whose centroid falls outside a Europe
   bounding box (Canaries, Azores, overseas territories, Russia east of 60°E)
   are dropped so `fitExtent` frames the continent.
5. **Projection & render** — `d3.geoNaturalEarth1().fitExtent(...)` +
   `d3.geoPath`, one `<path>` per country.
6. **Choropleth** — values mapped through a power curve (exponent 0.55 to
   spread the low end) into `d3.interpolateViridis`; the legend gradient in
   CSS mirrors the same stops.
7. **Zoom/pan** — `d3.zoom()` with `scaleExtent([1, 8])` transforming a
   single `<g>`; stroke width divided by the zoom factor.
8. **Tooltip** — absolutely-positioned div following `mousemove`, offset
   against the panel's bounding rect.
9. **Detail panel** — click handler fills stat fields and a CSS-width share
   bar.
10. **Async snapshot box** — the keyless, CORS-enabled Wikipedia REST API
    (`/api/rest_v1/page/summary/{title}`) with an `AbortController` to cancel
    stale requests, plus loading / content / error states.

## Run locally

Any static server works:

```bash
python3 -m http.server 8080
# or
npx serve .
```

Then open http://localhost:8080.

## Deploy to Vercel

Pick one:

1. **Dashboard** — vercel.com → *Add New → Project* → import this repo.
   Framework preset: **Other**. No build command, no output directory.
   Click Deploy.
2. **CLI** — `npm i -g vercel && vercel` from the repo root, accept the
   defaults, then `vercel --prod`.
3. **Git integration** — once the repo is linked, every push deploys a
   preview; pushes to the production branch go live.

## Data sources & caveats

- **Migrant share** (`foreignBornShare`): international migrant stock as % of
  population, mid-2020 — UN DESA *International Migrant Stock 2020*.
- **Asylum applications** (`asylum2024`): first-time asylum applicants,
  calendar 2024 — Eurostat `migr_asyappctza`; UK figure from Home Office
  statistics.
- **Global counter anchors**: UN DESA global estimates (281M in 2020, 304M in
  2024).
- **Country snapshots**: Wikipedia REST API, fetched client-side.

All figures are **approximate and rounded** for demonstration. Refresh them
from the primary sources before using this for anything beyond a demo.
