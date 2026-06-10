/* ==========================================================================
   Migration — The Real Numbers  ·  app.js

   This is where all the "how was it made" lives. Four self-contained pieces:

     1. animateCounters()  — the count-up stat numbers (requestAnimationFrame)
     2. startCountdown()   — the live clock (plain Date math)
     3. renderMap()        — the interactive choropleth (D3 + TopoJSON)
     4. country picker      — dropdown wired to the same data + map

   Every figure is real and sourced (see the footer / README.md).
   ========================================================================== */

/* --------------------------------------------------------------------------
   DATA
   International migrant stock by country of residence (UN DESA, 2020).
   "Migrant stock" = people living in a country who were born in another.
   Rounded to the nearest 100k and illustrative — see README for the caveat.
   Keys must match the country names in the world-atlas TopoJSON file.
   -------------------------------------------------------------------------- */
const MIGRANTS_BY_COUNTRY = {
  "United States of America": 50600000,
  "Germany": 15800000,
  "Saudi Arabia": 13500000,
  "Russia": 11600000,
  "United Kingdom": 9400000,
  "United Arab Emirates": 8700000,
  "France": 8500000,
  "Canada": 8000000,
  "Australia": 7700000,
  "Spain": 6800000,
  "Italy": 6400000,
  "Turkey": 6100000,
  "India": 4900000,
  "Ukraine": 4900000,
  "Kazakhstan": 3700000,
  "Thailand": 3600000,
  "Malaysia": 3500000,
  "Jordan": 3400000,
  "Pakistan": 3300000,
  "Kuwait": 3100000,
  "South Africa": 2900000,
  "Iran": 2800000,
  "Japan": 2800000,
  "Switzerland": 2500000,
  "Netherlands": 2400000,
  "Argentina": 2300000,
  "Sweden": 2000000,
  "Belgium": 1900000,
  "Israel": 1900000,
  "Austria": 1700000,
  "Lebanon": 1700000,
  "Greece": 1300000,
  "Mexico": 1200000,
  "Brazil": 1100000,
  "China": 1000000,
  "Poland": 800000,
};

/* small helper: format a raw migrant count as "12.4M" / "800K" */
function formatPeople(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1) + "M";
  if (n >= 1000)    return Math.round(n / 1000) + "K";
  return String(n);
}

/* ==========================================================================
   1. ANIMATED STAT COUNTERS
   The classic "number ticking up" effect. We interpolate from 0 to a target
   over a fixed duration using requestAnimationFrame + an easing curve.
   ========================================================================== */
function animateCounters() {
  const els = document.querySelectorAll(".stat");
  const DURATION = 1600; // ms

  // easeOutCubic — fast start, gentle landing
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  els.forEach((el) => {
    const target   = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix   = el.dataset.prefix || "";
    const suffix   = el.dataset.suffix || "";
    const out      = el.querySelector(".stat-value");

    let startTime = null;
    function frame(now) {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / DURATION, 1);
      const value = target * ease(progress);
      out.textContent = prefix + value.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}

/* Only start the count-up once the stats scroll into view (nicer feel). */
function observeCounters() {
  const stats = document.getElementById("stats");
  if (!("IntersectionObserver" in window)) { animateCounters(); return; }
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { animateCounters(); obs.disconnect(); }
    });
  }, { threshold: 0.4 });
  io.observe(stats);
}

/* ==========================================================================
   2. COUNTDOWN  (to the next World Refugee Day, 20 June)
   Pure Date math, re-rendered every second. If this year's date has passed,
   we roll over to next year automatically.
   ========================================================================== */
function startCountdown() {
  const pad = (n) => String(n).padStart(2, "0");

  function nextRefugeeDay() {
    const now = new Date();
    let year = now.getFullYear();
    let target = new Date(year, 5, 20, 0, 0, 0); // month is 0-indexed → 5 = June
    if (target < now) target = new Date(year + 1, 5, 20, 0, 0, 0);
    return target;
  }

  const els = {
    days:  document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins:  document.getElementById("cd-mins"),
    secs:  document.getElementById("cd-secs"),
  };

  function tick() {
    const diff = nextRefugeeDay() - new Date();           // milliseconds remaining
    const totalSeconds = Math.max(0, Math.floor(diff / 1000));
    els.days.textContent  = Math.floor(totalSeconds / 86400);
    els.hours.textContent = pad(Math.floor((totalSeconds % 86400) / 3600));
    els.mins.textContent  = pad(Math.floor((totalSeconds % 3600) / 60));
    els.secs.textContent  = pad(totalSeconds % 60);
  }

  tick();
  setInterval(tick, 1000);
}

/* ==========================================================================
   3. INTERACTIVE CHOROPLETH MAP  (D3 + TopoJSON)
   Steps:
     a. load a world map (TopoJSON) and convert it to GeoJSON features
     b. project lon/lat → x/y with a map projection
     c. fill each country by its migrant count via a colour scale
     d. add hover tooltips, click-to-select, and scroll/drag zoom
   ========================================================================== */
const WORLD_TOPO = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

let mapPaths = null;   // d3 selection of country <path>s (used by the picker)
let selectedName = null;

async function renderMap() {
  const svg = d3.select("#map-svg");
  const width = 960, height = 500;            // matches the viewBox in the HTML
  const g = svg.append("g");                  // everything zoomable lives in here
  const tooltip = document.getElementById("tooltip");

  // (a) load + decode the world geometry
  const world = await d3.json(WORLD_TOPO);
  const countries = topojson.feature(world, world.objects.countries).features;

  // (b) projection — geoNaturalEarth1 is a friendly, undistorted world view
  const projection = d3.geoNaturalEarth1()
    .fitSize([width, height], { type: "FeatureCollection", features: countries });
  const path = d3.geoPath(projection);

  // (c) colour scale. sqrt scale so the U.S. (huge) doesn't flatten everyone
  //     else; GnBu = a calm green-blue ramp (the opposite of alarm-red).
  const maxVal = d3.max(Object.values(MIGRANTS_BY_COUNTRY));
  const color = d3.scaleSequentialSqrt(d3.interpolateGnBu).domain([0, maxVal]);

  mapPaths = g.selectAll("path")
    .data(countries)
    .join("path")
      .attr("d", path)
      .attr("class", "country")
      .attr("fill", (d) => {
        const v = MIGRANTS_BY_COUNTRY[d.properties.name];
        return v ? color(v) : "#1a2540";   // no-data countries: muted slate
      })
      // (d) interactions ------------------------------------------------
      .on("mousemove", (event, d) => {
        const v = MIGRANTS_BY_COUNTRY[d.properties.name];
        tooltip.hidden = false;
        tooltip.innerHTML = v
          ? `<div class="tt-name">${d.properties.name}</div>
             <div><span class="tt-val">${formatPeople(v)}</span> international migrants live here</div>`
          : `<div class="tt-name">${d.properties.name}</div><div>no data in this set</div>`;
        // position relative to the map wrapper
        const wrap = svg.node().parentNode.getBoundingClientRect();
        tooltip.style.left = (event.clientX - wrap.left) + "px";
        tooltip.style.top  = (event.clientY - wrap.top)  + "px";
      })
      .on("mouseleave", () => { tooltip.hidden = true; })
      .on("click", (event, d) => selectCountry(d.properties.name));

  // (d cont.) zoom + pan. Scroll/pinch to zoom, drag to pan.
  const zoom = d3.zoom()
    .scaleExtent([1, 8])
    .on("zoom", (event) => g.attr("transform", event.transform));
  svg.call(zoom);

  // fill the dropdown now that we know which countries have data
  buildCountryPicker();
}

/* Highlight a country, update the detail panel, sync the dropdown. */
function selectCountry(name) {
  selectedName = name;
  const value = MIGRANTS_BY_COUNTRY[name];

  // visual highlight on the map
  if (mapPaths) {
    mapPaths.classed("selected", (d) => d.properties.name === name);
  }

  // detail panel
  const elName = document.getElementById("detail-name");
  const elBody = document.getElementById("detail-body");
  elName.textContent = name;
  elBody.innerHTML = value
    ? `<span class="big">${value.toLocaleString()}</span> international migrants live in ${name} —
       <span class="big">${formatPeople(value)}</span> people who left another country to build a life here.
       <br><span style="font-size:.82rem">Source: UN DESA International Migrant Stock 2020 (approx.)</span>`
    : `We don't have a migrant figure for ${name} in this illustrative dataset.`;

  // keep the dropdown in sync
  const select = document.getElementById("country-select");
  if (select.value !== name) select.value = name;
}

/* ==========================================================================
   4. COUNTRY PICKER  (dropdown)
   Populated from the data so it can never point at a country the map can't
   highlight. Selecting one reuses the exact same selectCountry() path.
   ========================================================================== */
function buildCountryPicker() {
  const select = document.getElementById("country-select");
  Object.keys(MIGRANTS_BY_COUNTRY)
    .sort((a, b) => a.localeCompare(b))
    .forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      select.appendChild(opt);
    });
  select.addEventListener("change", (e) => {
    if (e.target.value) selectCountry(e.target.value);
  });
}

/* ==========================================================================
   BOOT
   ========================================================================== */
window.addEventListener("DOMContentLoaded", () => {
  observeCounters();
  startCountdown();
  renderMap().catch((err) => {
    console.error("Map failed to load:", err);
    document.getElementById("detail-body").textContent =
      "The map needs an internet connection to load its geometry from the CDN. " +
      "Open this page online and it will appear.";
  });
});
