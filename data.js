/*
 * Static dataset consumed by app.js (window.EUROPE_DATA).
 * Figures are approximate and rounded — see README for sources and caveats.
 *  - population:        2024 mid-year estimate
 *  - foreignBornShare:  international migrant stock as % of population, mid-2020 (UN DESA)
 *  - asylum2024:        first-time asylum applicants, calendar year 2024
 *                       (Eurostat migr_asyappctza; UK: Home Office applications),
 *                       null where not applicable / not reported
 */
window.EUROPE_DATA = {
  meta: {
    title: "Migration Data Explorer",
    period: "Reference years 2020–2024",
    shareMetric: "International migrant stock as % of population, mid-2020 (UN DESA)",
    asylumMetric: "First-time asylum applicants, calendar year 2024 (Eurostat / UK Home Office)",
    sources: [
      "UN DESA International Migrant Stock 2020 & 2024 (global totals)",
      "Eurostat migr_asyappctza — first-time asylum applicants, 2024",
      "UK Home Office immigration statistics, year ending Dec 2024",
      "Wikipedia REST API (country snapshots)",
    ],
    disclaimer:
      "Educational demo. All figures are approximate, rounded compilations of public statistics and may lag revisions. " +
      "The live counter is a linear interpolation between UN DESA global estimates (281M mid-2020 → 304M mid-2024), not a measurement. " +
      "Verify against the primary sources before reusing any number.",
  },
  countries: [
    { id: "ALB", name: "Albania", population: 2750000, foreignBornShare: 1.7, asylum2024: null },
    { id: "AUT", name: "Austria", population: 9130000, foreignBornShare: 19.3, asylum2024: 25000 },
    { id: "BLR", name: "Belarus", population: 9050000, foreignBornShare: 11.6, asylum2024: null },
    { id: "BEL", name: "Belgium", population: 11820000, foreignBornShare: 17.3, asylum2024: 37000 },
    { id: "BIH", name: "Bosnia & Herzegovina", wiki: "Bosnia and Herzegovina", population: 3160000, foreignBornShare: 1.1, asylum2024: null },
    { id: "BGR", name: "Bulgaria", population: 6430000, foreignBornShare: 2.7, asylum2024: 12000 },
    { id: "HRV", name: "Croatia", population: 3850000, foreignBornShare: 13.5, asylum2024: 2000 },
    { id: "CYP", name: "Cyprus", population: 1330000, foreignBornShare: 16.0, asylum2024: 7000 },
    { id: "CZE", name: "Czechia", population: 10900000, foreignBornShare: 4.8, asylum2024: 1300 },
    { id: "DNK", name: "Denmark", population: 5960000, foreignBornShare: 12.4, asylum2024: 2300 },
    { id: "EST", name: "Estonia", population: 1370000, foreignBornShare: 14.9, asylum2024: 500 },
    { id: "FIN", name: "Finland", population: 5600000, foreignBornShare: 7.0, asylum2024: 3000 },
    { id: "FRA", name: "France", population: 68400000, foreignBornShare: 13.1, asylum2024: 131000 },
    { id: "DEU", name: "Germany", population: 84500000, foreignBornShare: 18.8, asylum2024: 230000 },
    { id: "GRC", name: "Greece", population: 10400000, foreignBornShare: 12.9, asylum2024: 70000 },
    { id: "HUN", name: "Hungary", population: 9580000, foreignBornShare: 6.1, asylum2024: 30 },
    { id: "ISL", name: "Iceland", population: 390000, foreignBornShare: 15.5, asylum2024: 1500 },
    { id: "IRL", name: "Ireland", wiki: "Republic of Ireland", population: 5340000, foreignBornShare: 17.6, asylum2024: 18500 },
    { id: "ITA", name: "Italy", population: 58900000, foreignBornShare: 10.6, asylum2024: 151000 },
    { id: "LVA", name: "Latvia", population: 1870000, foreignBornShare: 12.4, asylum2024: 250 },
    { id: "LTU", name: "Lithuania", population: 2890000, foreignBornShare: 3.7, asylum2024: 600 },
    { id: "LUX", name: "Luxembourg", population: 670000, foreignBornShare: 47.6, asylum2024: 2200 },
    { id: "MDA", name: "Moldova", population: 2420000, foreignBornShare: 4.0, asylum2024: null },
    { id: "MNE", name: "Montenegro", population: 620000, foreignBornShare: 11.3, asylum2024: null },
    { id: "MKD", name: "North Macedonia", population: 1810000, foreignBornShare: 6.4, asylum2024: null },
    { id: "NLD", name: "Netherlands", population: 18000000, foreignBornShare: 13.8, asylum2024: 32000 },
    { id: "NOR", name: "Norway", population: 5600000, foreignBornShare: 16.1, asylum2024: 5000 },
    { id: "POL", name: "Poland", population: 36600000, foreignBornShare: 2.2, asylum2024: 17000 },
    { id: "PRT", name: "Portugal", population: 10640000, foreignBornShare: 10.0, asylum2024: 2500 },
    { id: "ROU", name: "Romania", population: 19050000, foreignBornShare: 3.7, asylum2024: 11000 },
    { id: "RUS", name: "Russia", population: 143800000, foreignBornShare: 8.0, asylum2024: null },
    { id: "SRB", name: "Serbia", population: 6600000, foreignBornShare: 9.7, asylum2024: null },
    { id: "SVK", name: "Slovakia", population: 5420000, foreignBornShare: 3.6, asylum2024: 150 },
    { id: "SVN", name: "Slovenia", population: 2120000, foreignBornShare: 13.2, asylum2024: 4000 },
    { id: "ESP", name: "Spain", population: 48600000, foreignBornShare: 14.6, asylum2024: 164000 },
    { id: "SWE", name: "Sweden", population: 10550000, foreignBornShare: 20.0, asylum2024: 9000 },
    { id: "CHE", name: "Switzerland", population: 8960000, foreignBornShare: 28.8, asylum2024: 27000 },
    { id: "TUR", name: "Türkiye", wiki: "Turkey", population: 85300000, foreignBornShare: 7.2, asylum2024: null },
    { id: "UKR", name: "Ukraine", population: 37700000, foreignBornShare: 11.2, asylum2024: null },
    { id: "GBR", name: "United Kingdom", population: 68300000, foreignBornShare: 13.8, asylum2024: 84000 },
  ],
};
