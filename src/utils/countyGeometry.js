// 2026-11-30: the live ArcGIS county-boundary service returns a ~20 MB
// GeoJSON (548k vertices) that took 11+ seconds to download here and over a
// minute of blank white panel for visitors. The map only ever draws 100
// counties at 900px wide, so the site now ships a simplified local copy —
// public/county-boundaries.json (165 KB, 8,150 vertices, Douglas-Peucker
// 0.002°, generated 2026-11-30 from this same NC OneMap service) — and
// fetches it first. The live service is only the fallback if the local
// file fails, and it is asked for reduced precision with a hard timeout so
// it can never hang the map for a minute again.
const BUNDLED_GEOJSON_URL = "/county-boundaries.json";
const COUNTY_GEOJSON_URL = "https://services1.arcgis.com/YBWrN5qiESVpqi92/arcgis/rest/services/ncgs_state_county_boundary/FeatureServer/0/query?where=1%3D1&outFields=County,FIPS&returnGeometry=true&outSR=4326&geometryPrecision=4&f=geojson";

let countyGeometryPromise;

async function fetchJsonWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`County boundary source returned ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function validateCollection(data, source) {
  if (!Array.isArray(data.features) || data.features.length < 95) {
    throw new Error(`The county boundary service (${source}) did not return the expected statewide county set.`);
  }
  return data;
}

export function normalizeCountyMapName(value = "") {
  return String(value).toLowerCase().replace(/\s+county$/i, "").replace(/[^a-z0-9]/g, "");
}

export function getCountyGeometryCollection() {
  if (!countyGeometryPromise) {
    countyGeometryPromise = fetchJsonWithTimeout(BUNDLED_GEOJSON_URL, 15000)
      .then((data) => validateCollection(data, "bundled"))
      .catch(() => fetchJsonWithTimeout(COUNTY_GEOJSON_URL, 20000)
        .then((data) => validateCollection(data, "live")))
      .catch((error) => {
        countyGeometryPromise = null;
        throw error;
      });
  }
  return countyGeometryPromise;
}

export function getCountyFeatureMap(collection) {
  return new Map((collection?.features || []).map((feature) => [
    normalizeCountyMapName(feature.properties?.County),
    feature
  ]));
}

function geometryRings(feature) {
  const geometry = feature?.geometry;
  if (!geometry) return [];
  if (geometry.type === "Polygon") return geometry.coordinates || [];
  if (geometry.type === "MultiPolygon") return (geometry.coordinates || []).flat();
  return [];
}

function makeProjector(features, width, height, padding) {
  const points = features.flatMap((feature) => geometryRings(feature).flat());
  // Never spread the point arrays into Math.min/Math.max: the full statewide
  // boundary set carries far more vertices than the engine's argument limit,
  // which threw "Maximum call stack size exceeded" and blanked the whole app
  // (the recovery screen then sat in front of the page). Single-pass loop.
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const point of points) {
    const x = point[0];
    const y = point[1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  if (!points.length || !Number.isFinite(minX) || !Number.isFinite(minY) || maxX === minX || maxY === minY) {
    return () => [width / 2, height / 2];
  }
  const scale = Math.min((width - padding * 2) / (maxX - minX), (height - padding * 2) / (maxY - minY));
  const drawnWidth = (maxX - minX) * scale;
  const drawnHeight = (maxY - minY) * scale;
  const offsetX = (width - drawnWidth) / 2;
  const offsetY = (height - drawnHeight) / 2;
  return ([lon, lat]) => [
    offsetX + (lon - minX) * scale,
    height - offsetY - (lat - minY) * scale
  ];
}

export function countyFeaturePath(feature, width = 160, height = 100, padding = 7) {
  if (!feature) return "";
  const project = makeProjector([feature], width, height, padding);
  return geometryRings(feature).map((ring) => ring.map((point, index) => {
    const [x, y] = project(point);
    return `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ") + " Z").join(" ");
}

export function countyCollectionPaths(collection, width = 900, height = 500, padding = 10) {
  const features = collection?.features || [];
  if (!features.length) return [];
  const project = makeProjector(features, width, height, padding);
  return features.map((feature) => ({
    feature,
    name: feature.properties?.County || "County",
    fips: feature.properties?.FIPS || "",
    d: geometryRings(feature).map((ring) => ring.map((point, index) => {
      const [x, y] = project(point);
      return `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
    }).join(" ") + " Z").join(" ")
  }));
}
