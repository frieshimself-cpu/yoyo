# Migration — The Real Numbers

A small, self-contained learning project: the **same building blocks** a site
like `imtracker.xyz` uses — an interactive choropleth world map, animated stat
counters, a live countdown, and a dark single-page layout — but wired to **real,
sourced data** and an honest message instead of fear.

No build step, no backend. Three files do everything.

## Run it

```bash
# from this folder, start any static server, e.g.:
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser. You need an internet connection the
first time, because the map geometry and the D3 library load from a CDN.

## How each piece works (the part you wanted to see)

Everything lives in **`app.js`**, split into four clearly-commented sections:

| # | Piece | Technique |
|---|-------|-----------|
| 1 | **Stat counters** | A `requestAnimationFrame` loop interpolates each number from 0 to its target with an `easeOutCubic` curve. The targets live in `data-*` attributes in the HTML, so you change a number without touching JS. An `IntersectionObserver` delays the animation until the stats scroll into view. |
| 2 | **Countdown** | Plain `Date` math. We compute the next 20 June, subtract `new Date()`, and re-render days/hrs/min/sec every second with `setInterval`. It auto-rolls to next year once the date passes. |
| 3 | **Choropleth map** | `D3` + a `world-atlas` TopoJSON file. We (a) load the geometry, (b) project it with `geoNaturalEarth1`, (c) fill each country by its migrant count using a **sqrt colour scale** (`d3.interpolateGnBu`), and (d) add hover tooltips, click-to-select, and scroll/drag zoom via `d3.zoom`. |
| 4 | **Country picker** | A `<select>` built from the data object, so it can only ever name countries the map can highlight. It calls the same `selectCountry()` used by map clicks. |

The two libraries are pulled from a CDN at the bottom of `index.html`:

```html
<script src="https://cdn.jsdelivr.net/npm/d3@7"></script>
<script src="https://cdn.jsdelivr.net/npm/topojson-client@3"></script>
```

### Re-skinning it

All colours, spacing and the corner radius are CSS variables at the top of
`styles.css` (`:root { ... }`). Swap `--accent` and `--bg` and the whole site
changes mood. The map's colour ramp is set in `app.js` (`d3.interpolateGnBu`) —
swap it for any [d3 sequential scheme](https://github.com/d3/d3-scale-chromatic).

### Plugging in your own data

This is the template for your future positive site. To repurpose it:

1. Replace `MIGRANTS_BY_COUNTRY` in `app.js` with your own `{ "Country Name": value }`
   object. **Keys must match** the names in the world-atlas file
   (e.g. `"United States of America"`, not `"USA"`).
2. Update the four `.stat` blocks and the Myth/Fact cards in `index.html`.
3. Update the `<footer>` sources.

## Data & sources

Every figure is real and cited in the page footer. Headlines:

- **281M international migrants (~3.6% of people)** — UN DESA, International Migrant Stock 2020.
- **$831B remittances (2022)** — World Bank / KNOMAD, via IOM World Migration Report 2024.
- **~60% lower incarceration** for U.S. immigrants vs. the U.S.-born — Abramitzky, Boustan et al., NBER 2024.
- **43.4M refugees** — UNHCR, mid-2024.
- **Refugee terrorism risk ~1 in 3.86 billion/yr** — Nowrasteh, Cato Institute 2016.

> Map values are rounded to the nearest 100k and are illustrative. Always check
> the primary sources before quoting any number publicly.

## Why this version

The original tracker exists to make people afraid of immigrants by tying them to
crime. The honest data points the other way — migrants are a small, stable share
of humanity who, by most measures, commit *less* crime and contribute *more* than
the myths claim. Same engineering, opposite conclusion.
