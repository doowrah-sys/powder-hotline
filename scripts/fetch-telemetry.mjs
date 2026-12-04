#!/usr/bin/env node
// Fetches batched Open-Meteo (GFS + RRFS) and deduplicated NWS GYX forecasts
// and writes data/telemetry.json for zero-429 GitHub Pages hosting.
import fs from "node:fs";
import path from "node:path";

const RESORTS = {
  cannon: {
    id: "cannon",
    summitCoords: { lat: 44.1566, lon: -71.6988 },
    elevations: [
      { id: "summit", meters: 1244 },
      { id: "mid",    meters: 914 },
      { id: "base",   meters: 579 }
    ],
    nws: {
      summit: { label: "Summit Grid", pointUrl: "https://api.weather.gov/points/44.1566,-71.6988", forecastUrl: "https://api.weather.gov/gridpoints/GYX/21,72/forecast", gridId: "GYX (21,72)", elevFt: 3720 },
      base:   { label: "Base Grid",   pointUrl: "https://api.weather.gov/points/44.1765,-71.701",  forecastUrl: "https://api.weather.gov/gridpoints/GYX/21,73/forecast", gridId: "GYX (21,73)", elevFt: 2014 }
    }
  },
  waterville: {
    id: "waterville",
    summitCoords: { lat: 43.9658, lon: -71.5292 },
    elevations: [
      { id: "summit", meters: 1220 },
      { id: "mid",    meters: 884 },
      { id: "base",   meters: 555 }
    ],
    nws: {
      summit: { label: "Summit Grid", pointUrl: "https://api.weather.gov/points/43.9658,-71.5292", forecastUrl: "https://api.weather.gov/gridpoints/GYX/28,64/forecast", gridId: "GYX (28,64)", elevFt: 2018 },
      base:   { label: "Base Grid",   pointUrl: "https://api.weather.gov/points/43.9612,-71.522",  forecastUrl: "https://api.weather.gov/gridpoints/GYX/28,64/forecast", gridId: "GYX (28,64)", elevFt: 2018 }
    }
  },
  bretton: {
    id: "bretton",
    summitCoords: { lat: 44.2428, lon: -71.4703 },
    elevations: [
      { id: "summit", meters: 945 },
      { id: "mid",    meters: 716 },
      { id: "base",   meters: 488 }
    ],
    nws: {
      summit: { label: "Summit Grid", pointUrl: "https://api.weather.gov/points/44.2428,-71.4703", forecastUrl: "https://api.weather.gov/gridpoints/GYX/28,77/forecast", gridId: "GYX (28,77)", elevFt: 2799 },
      base:   { label: "Base Grid",   pointUrl: "https://api.weather.gov/points/44.2592,-71.4602", forecastUrl: "https://api.weather.gov/gridpoints/GYX/28,78/forecast", gridId: "GYX (28,78)", elevFt: 1749 }
    }
  }
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url, headers = {}, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    const res = await fetch(url, { headers });
    if (res.status === 429 && i < retries) {
      const ra = Number(res.headers.get("retry-after"));
      const waitMs = (!isNaN(ra) && ra > 0 ? Math.min(ra + 2, 45) : 15) * 1000;
      console.log(`[429] Waiting ${waitMs / 1000}s before retrying...`);
      await sleep(waitMs);
      continue;
    }
    if (res.status >= 500 && i < retries) {
      await sleep(2000 * (i + 1));
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.json();
  }
  throw new Error(`Failed after retries: ${url}`);
}

async function main() {
  const resortKeys = ["cannon", "waterville", "bretton"];
  const slots = [];
  resortKeys.forEach((rk) => {
    RESORTS[rk].elevations.forEach((el) => slots.push({ resortKey: rk, resort: RESORTS[rk], el }));
  });

  const lats = slots.map((s) => s.resort.summitCoords.lat).join(",");
  const lons = slots.map((s) => s.resort.summitCoords.lon).join(",");
  const elevs = slots.map((s) => s.el.meters).join(",");

  const commonParams =
    `&current=temperature_2m,relative_humidity_2m,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m,wind_direction_10m`
    + `&hourly=temperature_2m,dew_point_2m,relative_humidity_2m,precipitation,rain,snowfall,weather_code,cloud_cover,visibility,freezing_level_height,wind_speed_10m,wind_gusts_10m,wind_direction_10m`
    + `&daily=temperature_2m_max,temperature_2m_min,snowfall_sum,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max`
    + `&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=America%2FNew_York&past_days=2&forecast_days=6`;

  const gfsBatchUrl = `https://api.open-meteo.com/v1/gfs?latitude=${lats}&longitude=${lons}&elevation=${elevs}&models=gfs_seamless${commonParams}`;
  const stdBatchUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&elevation=${elevs}${commonParams}`;
  const rrfsBatchUrl = `https://api.open-meteo.com/v1/gfs?latitude=${lats}&longitude=${lons}&elevation=${elevs}&models=ncep_rrfs_conus`
    + `&current=temperature_2m,relative_humidity_2m,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m,wind_direction_10m`
    + `&hourly=temperature_2m,dew_point_2m,relative_humidity_2m,precipitation,rain,snowfall,weather_code,cloud_cover,visibility,freezing_level_height,wind_speed_10m,wind_gusts_10m,wind_direction_10m`
    + `&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=America%2FNew_York&past_days=2&forecast_days=3`;

  console.log("Fetching GFS Seamless 9-band batch...");
  let gfsArray = await fetchJson(gfsBatchUrl).catch(() => null);
  if (!Array.isArray(gfsArray) || gfsArray.length !== slots.length) {
    console.log("Falling back to Open-Meteo /v1/forecast...");
    gfsArray = await fetchJson(stdBatchUrl);
  }
  await sleep(1000);

  console.log("Fetching RRFS CONUS 3km 9-band batch...");
  const rrfsArray = await fetchJson(rrfsBatchUrl).catch(() => null);

  console.log("Fetching deduplicated NWS GYX forecasts...");
  const nwsHeaders = { "User-Agent": "HarwoodPowderHotline/5.0 (github-actions-snapshot)" };
  const nwsCache = new Map();
  async function getNwsPeriods(url) {
    if (!nwsCache.has(url)) {
      const json = await fetchJson(url, nwsHeaders).catch(() => null);
      nwsCache.set(url, json?.properties?.periods || null);
      await sleep(300);
    }
    return nwsCache.get(url);
  }

  const packs = {};
  for (const rk of resortKeys) {
    const meta = RESORTS[rk].nws;
    const sumPeriods = await getNwsPeriods(meta.summit.forecastUrl);
    const basePeriods = await getNwsPeriods(meta.base.forecastUrl);
    packs[rk] = {
      nwsSummit: sumPeriods ? { ...meta.summit, periods: sumPeriods } : null,
      nwsBase: basePeriods ? { ...meta.base, periods: basePeriods } : null,
      elevData: {}
    };
  }

  slots.forEach((slot, idx) => {
    const gfsItem = gfsArray[idx];
    const rrfsItem = Array.isArray(rrfsArray) ? rrfsArray[idx] : null;
    const hasValidRrfs = !!(
      rrfsItem?.hourly?.temperature_2m?.some((v) => v != null) &&
      rrfsItem?.current?.temperature_2m != null
    );
    packs[slot.resortKey].elevData[slot.el.id] = {
      rrfsUrl: rrfsBatchUrl,
      gfsUrl: gfsBatchUrl,
      rrfs: hasValidRrfs ? rrfsItem : null,
      gfs: gfsItem
    };
  });

  const out = {
    generatedAt: Date.now(),
    generatedIso: new Date().toISOString(),
    packs
  };

  const outPath = path.resolve("data/telemetry.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out), "utf8");
  console.log(`Wrote ${outPath} (${fs.statSync(outPath).size} bytes) at ${out.generatedIso}`);
}

main().catch((err) => {
  console.error("Snapshot fetch failed:", err);
  process.exit(1);
});
