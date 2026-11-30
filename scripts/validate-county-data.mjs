// Build-time county data validator — NC Travel Guide.
// Fails the build (exit 1) on bad county/town data, so a bad directory
// can never ship. Run first in `npm run build`.
//
// What it checks (all against src/data, the single source of truth):
// - exactly 100 counties, unique slugs and unique county names
// - region totals add up to exactly 100 (Mountains 27, Central Piedmont
//   34, Atlantic Coastal 33, Sandhills / Inner Coastal 6) and every
//   county maps to exactly one macro region (no double-counting — the
//   old cross-region labels that summed to 104 are retired)
// - "New Hanover" is spelled right, slug new-hanover-county
// - every town references a known county ("/" splits shared towns
//   across both counties), no duplicate town slugs
// - the four counties whose towns were reported shifted by one are
//   exactly right: Macon {Franklin, Highlands}, Madison {Hot Springs,
//   Marshall, Mars Hill}, Martin {Parmele, Robersonville, Williamston},
//   McDowell {Marion, Old Fort}
// Warnings only (do not fail): counties with no towns in cities.json.

import { readFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const readJson = async (file) => JSON.parse(await readFile(path.join(root, file), "utf8"));

const failures = [];
const warnings = [];
const fail = (message) => failures.push(message);

const normalize = (value) => String(value || "").toLowerCase()
  .replace(/\s+county$/i, "").replace(/[\s_-]/g, "").trim();

const counties = await readJson("src/data/counties.json");
const cities = await readJson("src/data/cities.json");
const macroRegions = await readJson("src/data/macro-regions.json");

// --- County count and uniqueness -----------------------------------------
if (counties.length !== 100) {
  fail(`counties.json has ${counties.length} counties, expected exactly 100`);
}
const slugs = counties.map((county) => county.Slug);
const duplicateSlugs = slugs.filter((slug, i) => slugs.indexOf(slug) !== i);
if (duplicateSlugs.length) fail(`duplicate county slugs: ${[...new Set(duplicateSlugs)].join(", ")}`);
const names = counties.map((county) => county.County);
const duplicateNames = names.filter((name, i) => names.indexOf(name) !== i);
if (duplicateNames.length) fail(`duplicate county names: ${[...new Set(duplicateNames)].join(", ")}`);

// --- Region totals: exactly one macro region per county, summing to 100 --
const getMacroRegions = (county) => {
  const label = county?.Region;
  if (macroRegions.cross_region_labels?.[label]) return macroRegions.cross_region_labels[label];
  return macroRegions.macro_regions
    .filter((region) => region.direct_region_labels.includes(label))
    .map((region) => region.name);
};
const regionCounts = {};
for (const county of counties) {
  const regions = getMacroRegions(county);
  if (regions.length !== 1) {
    fail(`${county.County} maps to ${regions.length} macro regions (${regions.join(", ") || "none"}), expected exactly 1`);
    continue;
  }
  regionCounts[regions[0]] = (regionCounts[regions[0]] || 0) + 1;
}
const expectedRegions = {
  Mountains: 27,
  "Central Piedmont": 34,
  "Atlantic Coastal": 33,
  "Sandhills / Inner Coastal": 6,
};
for (const [region, expected] of Object.entries(expectedRegions)) {
  const actual = regionCounts[region] || 0;
  if (actual !== expected) fail(`macro region "${region}" has ${actual} counties, expected ${expected}`);
}
const regionTotal = Object.values(regionCounts).reduce((sum, n) => sum + n, 0);
if (regionTotal !== 100) fail(`macro region totals sum to ${regionTotal}, expected 100`);

// --- New Hanover spelling --------------------------------------------------
const newHanover = counties.find((county) => normalize(county.County) === "newhanover");
if (!newHanover) {
  fail("New Hanover County is missing from counties.json");
} else if (newHanover.Slug !== "new-hanover-county") {
  fail(`New Hanover slug is "${newHanover.Slug}", expected "new-hanover-county"`);
}

// --- Towns: known counties, unique slugs, the four reported counties ------
const countyByName = new Map(counties.map((county) => [normalize(county.County), county]));
const townSlugs = new Set();
const townsByCounty = new Map();
for (const town of cities) {
  if (!town.Slug) {
    fail(`town "${town.City}" has no slug`);
    continue;
  }
  if (townSlugs.has(town.Slug)) fail(`duplicate town slug: ${town.Slug}`);
  townSlugs.add(town.Slug);
  const refs = String(town.County || "").split("/").map((part) => part.trim()).filter(Boolean);
  if (!refs.length) {
    fail(`town "${town.City}" (${town.Slug}) references no county`);
    continue;
  }
  for (const ref of refs) {
    const county = countyByName.get(normalize(ref));
    if (!county) {
      fail(`town "${town.City}" (${town.Slug}) references unknown county "${ref}"`);
      continue;
    }
    if (!townsByCounty.has(county.County)) townsByCounty.set(county.County, []);
    townsByCounty.get(county.County).push(town.City);
  }
}
const expectedTowns = {
  "Macon County": ["Franklin", "Highlands"],
  "Madison County": ["Hot Springs", "Marshall", "Mars Hill"],
  "Martin County": ["Parmele", "Robersonville", "Williamston"],
  "McDowell County": ["Marion", "Old Fort"],
};
for (const [countyName, expected] of Object.entries(expectedTowns)) {
  const actual = [...(townsByCounty.get(countyName) || [])].sort();
  const wanted = [...expected].sort();
  if (JSON.stringify(actual) !== JSON.stringify(wanted)) {
    fail(`${countyName} towns are [${actual.join(", ")}], expected [${wanted.join(", ")}]`);
  }
}
for (const county of counties) {
  if (!townsByCounty.has(county.County)) {
    warnings.push(`${county.County} has no towns in cities.json`);
  }
}

// --- Report -----------------------------------------------------------------
for (const warning of warnings) console.warn(`[validate-county-data] WARNING: ${warning}`);
if (failures.length) {
  for (const message of failures) console.error(`[validate-county-data] FAIL: ${message}`);
  console.error(`[validate-county-data] ${failures.length} failure(s) — build stopped.`);
  process.exit(1);
}
console.log(`[validate-county-data] OK: ${counties.length} counties, regions sum to 100, ${cities.length} towns checked.`);
