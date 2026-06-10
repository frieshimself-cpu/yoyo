(function () {
  "use strict";

  // ---------------------------------------------------------------- intro
  function initIntro() {
    const overlay = document.getElementById("introOverlay");
    if (!overlay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      overlay.remove();
      return;
    }
    window.setTimeout(() => overlay.classList.add("is-hiding"), 1500);
    window.setTimeout(() => overlay.remove(), 2150);
  }
  initIntro();

  const { meta, countries } = window.EUROPE_DATA;
  const byId = new Map(countries.map((c) => [c.id, c]));
  const fmt = new Intl.NumberFormat("en-GB");

  // world-atlas TopoJSON ids are ISO 3166-1 numeric; map them to alpha-3
  const NUM_TO_ISO3 = {
    8: "ALB", 20: "AND", 40: "AUT", 56: "BEL", 70: "BIH", 100: "BGR",
    112: "BLR", 191: "HRV", 196: "CYP", 203: "CZE", 208: "DNK", 233: "EST",
    246: "FIN", 250: "FRA", 276: "DEU", 300: "GRC", 348: "HUN", 352: "ISL",
    372: "IRL", 380: "ITA", 412: "XKX", 428: "LVA", 438: "LIE", 440: "LTU",
    442: "LUX", 492: "MCO", 498: "MDA", 499: "MNE", 528: "NLD", 578: "NOR",
    616: "POL", 620: "PRT", 642: "ROU", 643: "RUS", 674: "SMR", 688: "SRB",
    703: "SVK", 705: "SVN", 724: "ESP", 752: "SWE", 756: "CHE", 792: "TUR",
    804: "UKR", 807: "MKD", 826: "GBR",
  };

  // Countries drawn on the map but without a data row render as "no data"
  const ISO3_TO_NAME = {
    AND: "Andorra", LIE: "Liechtenstein", MCO: "Monaco", SMR: "San Marino",
    XKX: "Kosovo",
  };

  document.getElementById("disclaimerText").textContent = meta.disclaimer;
  document.getElementById("sourcesText").textContent =
    "Sources: " + meta.sources.join(" · ");

  // ---------------------------------------------------------------- colors
  const shareMax = d3.max(countries, (c) => c.foreignBornShare);

  /** Perceptually-uniform ramp; power < 1 spreads out the low end. */
  function colorScale(share) {
    const t = Math.pow(share / shareMax, 0.55);
    return d3.interpolateViridis(0.08 + 0.92 * Math.min(1, t));
  }

  // ------------------------------------------------------------ live counter
  // Linear interpolation between two published UN DESA global anchors.
  const ANCHOR_A = { t: Date.UTC(2020, 6, 1), v: 281_000_000 };
  const ANCHOR_B = { t: Date.UTC(2024, 6, 1), v: 304_000_000 };
  const RATE_PER_MS = (ANCHOR_B.v - ANCHOR_A.v) / (ANCHOR_B.t - ANCHOR_A.t);

  const counterEl = document.getElementById("liveCounter");
  function renderCounter() {
    const estimate = ANCHOR_B.v + (Date.now() - ANCHOR_B.t) * RATE_PER_MS;
    counterEl.textContent = fmt.format(Math.round(estimate));
  }
  renderCounter();
  window.setInterval(renderCounter, 1000);

  // ---------------------------------------------------------------- map
  const svg = d3.select("#europeMap");
  const g = svg.append("g");
  const tooltip = document.getElementById("mapTooltip");
  const mapPanel = document.querySelector(".map-panel");
  const detailEmpty = document.getElementById("detailEmpty");
  const detailContent = document.getElementById("detailContent");

  let selectedIso = null;
  let spotlightController = null;

  // Trim polygons outside the European viewport (Canaries, Azores, French
  // overseas territories, far-east Russia) so fitExtent frames the mainland.
  const VIEW_LON = [-25, 45];
  const VIEW_LAT = [34, 72];
  const RUS_MAX_LON = 60;

  function keepPolygon(coords, iso) {
    const [lon, lat] = d3.geoCentroid({
      type: "Feature",
      geometry: { type: "Polygon", coordinates: coords },
    });
    if (iso === "RUS" && lon > RUS_MAX_LON) return false;
    return lon >= VIEW_LON[0] && lon <= VIEW_LON[1] && lat >= VIEW_LAT[0] && lat <= VIEW_LAT[1];
  }

  function mainlandFeature(feature) {
    const iso = NUM_TO_ISO3[+feature.id];
    const geom = feature.geometry;
    if (!geom) return null;

    let polys = [];
    if (geom.type === "Polygon") polys = [geom.coordinates];
    else if (geom.type === "MultiPolygon") polys = geom.coordinates;
    else return feature;

    polys = polys.filter((poly) => keepPolygon(poly, iso));
    if (!polys.length) return null;

    const geometry =
      polys.length === 1
        ? { type: "Polygon", coordinates: polys[0] }
        : { type: "MultiPolygon", coordinates: polys };
    return { ...feature, geometry };
  }

  d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json")
    .then((world) => {
      const all = topojson.feature(world, world.objects.countries).features;
      const europe = all
        .filter((f) => NUM_TO_ISO3[+f.id])
        .map(mainlandFeature)
        .filter(Boolean);

      const projection = d3.geoNaturalEarth1().fitExtent(
        [[24, 16], [936, 700]],
        { type: "FeatureCollection", features: europe }
      );
      const path = d3.geoPath(projection);

      g.selectAll("path")
        .data(europe)
        .join("path")
        .attr("class", "country")
        .attr("d", path)
        .attr("fill", (d) => {
          const row = byId.get(NUM_TO_ISO3[+d.id]);
          return row ? colorScale(row.foreignBornShare) : "#262c36";
        })
        .on("mousemove", (event, d) => showTooltip(event, NUM_TO_ISO3[+d.id]))
        .on("mouseleave", hideTooltip)
        .on("click", (event, d) => selectCountry(NUM_TO_ISO3[+d.id]));

      const zoom = d3
        .zoom()
        .scaleExtent([1, 8])
        .on("zoom", (event) => {
          g.attr("transform", event.transform);
          g.attr("stroke-width", 1 / event.transform.k);
        });
      svg.call(zoom);
    })
    .catch(() => {
      mapPanel.insertAdjacentHTML(
        "beforeend",
        '<p class="map-error">Could not load the basemap (CDN unreachable). Reload to retry.</p>'
      );
    });

  // ---------------------------------------------------------------- tooltip
  function showTooltip(event, iso) {
    const row = byId.get(iso);
    const name = row ? row.name : ISO3_TO_NAME[iso] || iso;
    const detail = row
      ? `${row.foreignBornShare.toFixed(1)}% migrant share`
      : "no data";
    tooltip.innerHTML = `<strong>${name}</strong><span>${detail}</span>`;
    tooltip.hidden = false;
    const rect = mapPanel.getBoundingClientRect();
    tooltip.style.left = event.clientX - rect.left + 14 + "px";
    tooltip.style.top = event.clientY - rect.top + 12 + "px";
  }

  function hideTooltip() {
    tooltip.hidden = true;
  }

  // ------------------------------------------------------------ detail panel
  function selectCountry(iso) {
    const row = byId.get(iso);
    if (!row) return;
    selectedIso = iso;

    g.selectAll("path").classed(
      "is-selected",
      (d) => NUM_TO_ISO3[+d.id] === iso
    );

    detailEmpty.hidden = true;
    detailContent.hidden = false;

    const migrants = Math.round((row.population * row.foreignBornShare) / 100);
    document.getElementById("countryName").textContent = row.name;
    document.getElementById("statPopulation").textContent =
      "≈ " + fmt.format(row.population);
    document.getElementById("statMigrants").textContent =
      "≈ " + fmt.format(migrants);
    document.getElementById("statShare").textContent =
      row.foreignBornShare.toFixed(1) + "% of population (mid-2020, UN DESA)";
    document.getElementById("shareBarFill").style.width =
      Math.min(100, (row.foreignBornShare / shareMax) * 100) + "%";
    document.getElementById("statAsylum").textContent =
      row.asylum2024 == null
        ? "Not reported / not applicable"
        : "≈ " + fmt.format(row.asylum2024);

    loadSpotlight(row);
  }

  // Same async-panel pattern as a news box, backed by the keyless,
  // CORS-enabled Wikipedia REST API.
  async function loadSpotlight(row) {
    if (spotlightController) spotlightController.abort();
    spotlightController = new AbortController();
    const { signal } = spotlightController;

    const loading = document.getElementById("caseLoading");
    const content = document.getElementById("caseContent");
    const empty = document.getElementById("caseEmpty");
    loading.hidden = false;
    content.hidden = true;
    empty.hidden = true;

    try {
      const title = row.wiki || row.name;
      const res = await fetch(
        "https://en.wikipedia.org/api/rest_v1/page/summary/" +
          encodeURIComponent(title),
        { signal }
      );
      if (!res.ok) throw new Error("HTTP " + res.status);
      const page = await res.json();
      if (signal.aborted || selectedIso !== row.id) return;

      const img = document.getElementById("caseImage");
      if (page.thumbnail && page.thumbnail.source) {
        img.src = page.thumbnail.source;
        img.alt = row.name;
        img.hidden = false;
      } else {
        img.hidden = true;
      }
      document.getElementById("caseTitle").textContent =
        page.title || row.name;
      document.getElementById("caseSnippet").textContent = page.extract || "";
      document.getElementById("caseLink").href =
        (page.content_urls && page.content_urls.desktop.page) ||
        "https://en.wikipedia.org/wiki/" + encodeURIComponent(title);

      loading.hidden = true;
      content.hidden = false;
    } catch (err) {
      if (err.name === "AbortError") return;
      loading.hidden = true;
      empty.textContent = "Snapshot unavailable (offline?).";
      empty.hidden = false;
    }
  }
})();
