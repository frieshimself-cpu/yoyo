# cleantracker ⚡

A study rebuild of the **"live tracker" dashboard pattern** — countdown hero, ticking
counters, choropleth world map, country drill-down, rotating news box — with one
difference from the sites that inspired the question: **every number on the page is a
real, published statistic with a source**, and the page tells you exactly which parts
only *look* live.

The topic here is the world's switch to clean electricity (countdown to the COP28
"triple renewables by 2030" deadline, each country's real renewable share on the map).
The shell is topic-agnostic: swap the data file and the wording and the same frontend
tells any story — which is precisely the lesson.

## Run it

No build, no server, no dependencies to install:

```bash
# just open it
open index.html        # macOS  (xdg-open on Linux, start on Windows)

# or serve it
python3 -m http.server 8000
```

Works offline from disk because everything (D3, the map geometry, the data) is loaded
via local `<script src>` tags — `fetch()` would be blocked on `file://` URLs, plain
script tags are not.

## Anatomy: how each piece of a "tracker" site is made

| Component | Technique (see the matching numbered section in `index.html`) |
|---|---|
| Countdown clock | One target `Date`; `setInterval` subtracts `now` each second and splits the remainder into d/h/m/s. That's the entire mechanism behind every doomsday clock on the web. |
| "Live" counters | There is no live feed. Take a published **annual** total, divide by seconds-per-year, multiply by time since page load, repaint with `requestAnimationFrame`. Looks like telemetry; it's arithmetic on one yearly number. |
| Count-up numbers | Animate 0 → value with an easing curve (`easeOutCubic`) so stats feel weighty on load. |
| World map | TopoJSON geometry → `topojson.feature()` → D3 geo projection → one SVG `<path>` per country, filled by a color scale over your statistic. |
| Country drill-down | Map clicks and the dropdown both call a single `selectCountry()`, so the two entry points can never disagree. Panel shows value, rank, delta vs. world, and a sparkline. |
| "News" box | The original polls a news API on a timer and renders whatever matches its keywords — no vetting step, so it always "finds" something. Here the same UI rotates a hand-vetted list of dated events; the inert API version is in a comment at the bottom of the script. |
| The look | Near-black background, one saturated accent, huge tabular numerals, ALL-CAPS labels, a pulsing "live" dot. The urgency is a CSS theme, not a property of the data. |

### Three editorial dials hidden in the code

These are where dashboards quietly shade from *informing* into *persuading* — worth
knowing whichever side of them you're on:

1. **The color scale is the headline.** The same data reads "progress" in green and
   "threat" in red (`section 4` in the code).
2. **Y-axis range.** The sparkline pins y to 0–100% so every country is judged on the
   same scale; rescaling to each series' own min/max is the classic way to exaggerate
   or bury a trend (`section 6`).
3. **Extrapolated ≠ measured.** Anything ticking per-second on a statistics site is an
   extrapolation. This page labels its two extrapolations as such (`section 2`).

## Data pipeline

```
data/source/renewables.csv      raw download: Our World in Data grapher
        │                       "share-electricity-renewables" (source: Ember)
        ▼
tools/build_data.py             latest value + 2000→today series per country,
        │                       names aliased to the map's country names
        ▼
data/renewables.js              window.RENEW — loaded by index.html
```

Refresh with new data: replace the CSV, run `python3 tools/build_data.py`.
To retheme around a different dataset, emit the same `{pct, year, series}` shape from
any source and edit the labels in `index.html`.

## Files

```
index.html            the whole site — commented, ~700 lines, no framework
vendor/d3.min.js      D3 v7 (ISC license)
vendor/topojson.min.js
data/atlas.js         world-atlas countries-110m (Natural Earth, public domain)
data/renewables.js    generated country data (built from the CSV below)
data/source/…csv      raw OWID export, kept so the pipeline is reproducible
tools/build_data.py   CSV → renewables.js
```

## Sources

- Country & world shares: Ember Yearly Electricity Data via
  [Our World in Data](https://ourworldindata.org/grapher/share-electricity-renewables) (CC-BY)
- Capacity totals & build rates: IRENA, *Renewable Capacity Statistics 2025*
  (4,448 GW installed end-2024; +585 GW in 2024, ~452 GW of it solar)
- COP28 Global Renewables and Energy Efficiency Pledge (triple to ~11,000 GW by 2030)
- Map geometry: [world-atlas](https://github.com/topojson/world-atlas) / Natural Earth
