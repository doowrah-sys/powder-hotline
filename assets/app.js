/* =============================================================================
 * HARWOOD WHITE MOUNTAIN POWDER HOTLINE — ALPINE TELEMETRY & 3D WEATHER ENGINE
 * Local file:// compatible + GitHub Pages / PWA ready
 * ============================================================================= */

const RESORTS = {
  cannon: {
    id: "cannon",
    name: "Cannon Mountain",
    shortName: "Cannon Mtn",
    region: "Franconia Notch, NH",
    viewerUphillDeg: 200,
    trailMapUrl: "https://www.cannonmt.com/trail-map",
    reportLinks: [
      { label: "SNOW REPORT", url: "https://www.cannonmt.com/mountain-report" },
      { label: "LIFTS & TRAILS", url: "https://www.cannonmt.com/trails-lifts" },
      { label: "TRAIL MAP", url: "https://www.cannonmt.com/trail-map" }
    ],
    summitCoords: { lat: 44.1566, lon: -71.6988 },
    baseCoords:   { lat: 44.1765, lon: -71.7010 },
    demSpan:      { lat: 0.032, lon: 0.042 },
    windShelterBonus: 0,
    geoFeatures: {
      peaks: [
        { name: "CANNON SUMMIT 4,080'", lat: 44.1566, lon: -71.6988, color: "#00e5ff", type: "peak" },
        { name: "MITTERSILL 3,650'",    lat: 44.1628, lon: -71.7165, color: "#7dd3fc", type: "peak" },
        { name: "PEABODY BASE 1,900'",  lat: 44.1769, lon: -71.7017, color: "#ff7b00", type: "base" },
        { name: "TRAM BASE",            lat: 44.1702, lon: -71.6888, color: "#ffd166", type: "base" }
      ]
    },
    elevations: [
      { id: "summit", name: "Summit Peak",  feet: 4080, meters: 1244, accent: "#00e5ff" },
      { id: "mid",    name: "Mid-Mountain", feet: 3000, meters: 914,  accent: "#ff2a85" },
      { id: "base",   name: "Peabody Base", feet: 1900, meters: 579,  accent: "#ff7b00" }
    ]
  },
  waterville: {
    id: "waterville",
    name: "Waterville Valley",
    shortName: "Waterville Valley",
    region: "Mt. Tecumseh, NH",
    viewerUphillDeg: 315,
    trailMapUrl: "https://www.waterville.com/maps",
    reportLinks: [
      { label: "SNOW & TRAIL REPORT", url: "https://www.waterville.com/snow-report-maps" },
      { label: "TRAIL MAP", url: "https://www.waterville.com/maps" }
    ],
    summitCoords: { lat: 43.9598, lon: -71.5520 },
    baseCoords:   { lat: 43.9653, lon: -71.5288 },
    demSpan:      { lat: 0.032, lon: 0.044 },
    windShelterBonus: 3,
    geoFeatures: {
      peaks: [
        { name: "MT. TECUMSEH 4,004'", lat: 43.9594, lon: -71.5558, color: "#00e5ff", type: "peak" },
        { name: "GREEN PEAK 3,150'",   lat: 43.9544, lon: -71.5360, color: "#7dd3fc", type: "peak" },
        { name: "VALLEY BASE 1,820'",  lat: 43.9653, lon: -71.5288, color: "#ff7b00", type: "base" }
      ]
    },
    elevations: [
      { id: "summit", name: "Tecumseh Peak", feet: 4004, meters: 1220, accent: "#00e5ff" },
      { id: "mid",    name: "Sunburst Mid",  feet: 2900, meters: 884,  accent: "#ff2a85" },
      { id: "base",   name: "Base Area",     feet: 1820, meters: 555,  accent: "#ff7b00" }
    ]
  },
  bretton: {
    id: "bretton",
    name: "Bretton Woods",
    shortName: "Bretton Woods",
    region: "Crawford Notch / Rosebrook, NH",
    viewerUphillDeg: 215,
    trailMapUrl: "https://www.brettonwoods.com/plan-visit/maps/",
    reportLinks: [
      { label: "SNOW & TRAIL REPORT", url: "https://www.brettonwoods.com/snow-trail-report/" },
      { label: "TRAIL MAP", url: "https://www.brettonwoods.com/plan-visit/maps/" }
    ],
    summitCoords: { lat: 44.2428, lon: -71.4703 },
    baseCoords:   { lat: 44.2592, lon: -71.4602 },
    demSpan:      { lat: 0.036, lon: 0.048 },
    windShelterBonus: 6,
    geoFeatures: {
      peaks: [
        { name: "ROSEBROOK SUMMIT 3,100'", lat: 44.2428, lon: -71.4703, color: "#00e5ff", type: "peak" },
        { name: "WEST MOUNTAIN 2,950'",    lat: 44.2505, lon: -71.4795, color: "#7dd3fc", type: "peak" },
        { name: "MT. STICKNEY 2,550'",     lat: 44.2373, lon: -71.4577, color: "#a5f3fc", type: "peak" },
        { name: "SKI BASE LODGE 1,600'",   lat: 44.2592, lon: -71.4602, color: "#ff7b00", type: "base" }
      ]
    },
    elevations: [
      { id: "summit", name: "Rosebrook Summit", feet: 3100, meters: 945, accent: "#00e5ff" },
      { id: "mid",    name: "Mid-Mountain",     feet: 2350, meters: 716, accent: "#ff2a85" },
      { id: "base",   name: "Base Lodge",       feet: 1600, meters: 488, accent: "#ff7b00" }
    ]
  }
};

const STORAGE_KEYS = {
  WEATHER_CACHE: "powder_hotline_weather_v3",
  THRESHOLDS: "powder_hotline_thresholds_v1",
  PREFS: "powder_hotline_prefs_v1"
};
const CACHE_TTL_MS = 20 * 60 * 1000;      // 20-minute client cache (prevents 429s during testing)
const SNAPSHOT_MAX_AGE_MS = 90 * 60 * 1000; // Prefer hosted data/telemetry.json if <= 90 min old
const REFRESH_COOLDOWN_MS = 60 * 1000;    // 60-second cooldown between manual live refreshes

const DEFAULT_THRESHOLDS = { temp: 28, snowline: 2200, gust: 40, snow: 2 };

let activeView = "cannon";
let activeCamPreset = "base";
let activeTopoLayer = "opentopomap";
let showLiftNames = true;
let activeChartMetric = "temp";
let skiHourlyDayOffset = new Date().getHours() >= 16 ? 1 : 0; // Auto-show Tomorrow 8a-4p after 4pm when lifts close
let skiHourlyFocus = "summit"; // "summit" or "base"
let chartHoverIndex = null;
let chartMetaCache = null;
let mockMode = false;
let weatherFxOverride = "auto";
let lastLiveFetchAt = 0;
let lastSyncTimestamp = 0;
let lastSyncSource = "init";
let cooldownTimer = null;
let renderSeqId = 0;

let store = { cannon: null, waterville: null, bretton: null };
const demCache = {};
const topoTextureCache = {}; // ONLY stores complete, verified topo textures (never partial/fallback)
let scene3D = null;
let atmosphereFX = null;

// =============================================================================
// STORAGE & PREFERENCE HELPERS
// =============================================================================
function safeGetLocal(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function safeSetLocal(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (_) {}
}

function loadPreferences() {
  const prefs = safeGetLocal(STORAGE_KEYS.PREFS);
  if (prefs) {
    if (prefs.topoLayer === "opentopomap" || prefs.topoLayer === "usgs") {
      activeTopoLayer = prefs.topoLayer;
    }
    if (["cannon", "waterville", "bretton", "pick"].includes(prefs.activeView)) {
      activeView = prefs.activeView;
    }
    if (["temp", "snow", "precip", "wind", "snowline", "windchill", "wetbulb", "sky"].includes(prefs.chartMetric)) {
      activeChartMetric = prefs.chartMetric;
    }
    if (typeof prefs.showLiftNames === "boolean") {
      showLiftNames = prefs.showLiftNames;
    }
    if (prefs.skiHourlyFocus === "summit" || prefs.skiHourlyFocus === "base") {
      skiHourlyFocus = prefs.skiHourlyFocus;
    }
  }
  const th = safeGetLocal(STORAGE_KEYS.THRESHOLDS) || DEFAULT_THRESHOLDS;
  const setVal = (id, v) => { const el = document.getElementById(id); if (el && v != null) el.value = v; };
  setVal("th-temp", th.temp);
  setVal("th-snowline", th.snowline);
  setVal("th-gust", th.gust);
  setVal("th-snow", th.snow);

  // URL overrides (?mock=1, ?fx=heavy_snow, ?resort=waterville)
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mock") === "1" || params.get("mock") === "true") mockMode = true;
    const fx = params.get("fx");
    if (fx) weatherFxOverride = fx;
    const r = params.get("resort");
    if (["cannon", "waterville", "bretton", "pick", "sources", "share"].includes(r)) activeView = r;
  } catch (_) {}
}

function savePreferences() {
  safeSetLocal(STORAGE_KEYS.PREFS, {
    topoLayer: activeTopoLayer,
    activeView: (activeView === "sources" || activeView === "share") ? "cannon" : activeView,
    chartMetric: activeChartMetric,
    showLiftNames,
    skiHourlyFocus
  });
}

function onThresholdChange() {
  const th = {
    temp: parseFloat(document.getElementById("th-temp").value) || DEFAULT_THRESHOLDS.temp,
    snowline: parseFloat(document.getElementById("th-snowline").value) || DEFAULT_THRESHOLDS.snowline,
    gust: parseFloat(document.getElementById("th-gust").value) || DEFAULT_THRESHOLDS.gust,
    snow: parseFloat(document.getElementById("th-snow").value) || DEFAULT_THRESHOLDS.snow
  };
  safeSetLocal(STORAGE_KEYS.THRESHOLDS, th);
  renderCurrentView();
}

function resetThresholds() {
  document.getElementById("th-temp").value = DEFAULT_THRESHOLDS.temp;
  document.getElementById("th-snowline").value = DEFAULT_THRESHOLDS.snowline;
  document.getElementById("th-gust").value = DEFAULT_THRESHOLDS.gust;
  document.getElementById("th-snow").value = DEFAULT_THRESHOLDS.snow;
  onThresholdChange();
}

// =============================================================================
// INDEXEDDB TOPO TEXTURE CACHE (Persistent across reloads, safe on file://)
// =============================================================================
const TOPO_DB_NAME = "PowderHotlineTopoDB";
const TOPO_STORE_NAME = "textures";
const TOPO_DB_TTL_MS = 14 * 24 * 60 * 60 * 1000;

function openTopoDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("No IDB"));
    try {
      const req = indexedDB.open(TOPO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(TOPO_STORE_NAME)) {
          req.result.createObjectStore(TOPO_STORE_NAME, { keyPath: "key" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });
}

async function getCachedTopoDataUrl(key) {
  try {
    const db = await openTopoDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(TOPO_STORE_NAME, "readonly");
      const req = tx.objectStore(TOPO_STORE_NAME).get(key);
      req.onsuccess = () => {
        const rec = req.result;
        if (rec && rec.dataUrl && (Date.now() - rec.savedAt) < TOPO_DB_TTL_MS) {
          resolve(rec.dataUrl);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch (_) {
    return null;
  }
}

async function putCachedTopoDataUrl(key, dataUrl) {
  try {
    const db = await openTopoDB();
    await new Promise((resolve) => {
      const tx = db.transaction(TOPO_STORE_NAME, "readwrite");
      tx.objectStore(TOPO_STORE_NAME).put({ key, dataUrl, savedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch (_) {}
}

async function clearLocalCaches() {
  try { localStorage.removeItem(STORAGE_KEYS.WEATHER_CACHE); } catch (_) {}
  Object.keys(topoTextureCache).forEach((k) => {
    if (topoTextureCache[k] && topoTextureCache[k].dispose) topoTextureCache[k].dispose();
    delete topoTextureCache[k];
  });
  try {
    const db = await openTopoDB();
    await new Promise((resolve) => {
      const tx = db.transaction(TOPO_STORE_NAME, "readwrite");
      tx.objectStore(TOPO_STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch (_) {}
  updateSyncBadge("CLEARED", "is-stale");
  alert("Cleared cached weather and topo textures. Click Refresh All Peaks to re-fetch.");
}

// =============================================================================
// METEOROLOGY & WEATHER CLASSIFICATION HELPERS
// =============================================================================
function mToFt(m) { return m * 3.28084; }

function windChill(tempF, windMph) {
  if (tempF > 50 || windMph <= 3) return tempF;
  return 35.74 + 0.6215 * tempF - 35.75 * Math.pow(windMph, 0.16) + 0.4275 * tempF * Math.pow(windMph, 0.16);
}

function degToCompass(deg) {
  if (deg == null || isNaN(deg)) return "—";
  const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return dirs[Math.round(deg / 22.5) % 16];
}

function classifyWeatherState(cur) {
  const code = cur && cur.weather_code != null ? Number(cur.weather_code) : null;
  const tempF = cur && cur.temperature_2m != null ? Number(cur.temperature_2m) : 32;
  const precip = cur && cur.precipitation != null ? Number(cur.precipitation) : 0;
  const snow = cur && cur.snowfall != null ? Number(cur.snowfall) : 0;
  const rain = ((cur && cur.rain != null ? Number(cur.rain) : 0) + (cur && cur.showers != null ? Number(cur.showers) : 0));
  const clouds = cur && cur.cloud_cover != null ? Number(cur.cloud_cover) : null;

  if (code != null) {
    if ([95, 96, 99].includes(code)) {
      return { sky: "storm", precipType: tempF <= 32 ? "sleet" : "rain", label: tempF <= 32 ? "THUNDERSLEET / HAIL" : "THUNDERSTORM", color: "#ff2a85", rate: "HEAVY" };
    }
    if ([56, 57, 66, 67, 68, 69, 79, 83, 84].includes(code)) {
      return { sky: "overcast", precipType: "sleet", label: "SLEET / FREEZING MIX", color: "#ff7b00", rate: [57, 67, 69, 84].includes(code) ? "HEAVY" : "ACTIVE" };
    }
    if ([71, 73, 75, 77, 85, 86].includes(code)) {
      const isHeavy = [75, 86].includes(code);
      const isLight = [71, 77, 85].includes(code);
      return { sky: "overcast", precipType: "snow", label: isHeavy ? "HEAVY SNOW" : isLight ? "LIGHT SNOW" : "SNOWING", color: "#00e5ff", rate: isHeavy ? "HEAVY" : isLight ? "LIGHT" : "MOD" };
    }
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
      if (tempF <= 30) {
        return { sky: "overcast", precipType: "sleet", label: "FREEZING RAIN / SLEET", color: "#ff7b00", rate: "ACTIVE" };
      }
      const isHeavy = [65, 82].includes(code);
      const isLight = [51, 53, 61, 80].includes(code);
      return { sky: "overcast", precipType: "rain", label: isHeavy ? "HEAVY RAIN" : isLight ? "LIGHT RAIN / DRIZZLE" : "RAINING", color: "#38bdf8", rate: isHeavy ? "HEAVY" : isLight ? "LIGHT" : "MOD" };
    }
    if ([45, 48].includes(code)) {
      return { sky: "fog", precipType: "none", label: code === 48 ? "RIME FOG / IN CLOUD" : "SUMMIT FOG", color: "#94a3b8", rate: "DRY" };
    }
  }

  if (snow > 0 && rain > 0) {
    return { sky: "overcast", precipType: "sleet", label: "WINTRY MIX / SLEET", color: "#ff7b00", rate: "ACTIVE" };
  }
  if (snow > 0 || (precip > 0.005 && tempF <= 30)) {
    return { sky: "overcast", precipType: "snow", label: snow >= 0.25 ? "HEAVY SNOW" : "SNOW SHOWERS", color: "#00e5ff", rate: snow >= 0.25 ? "HEAVY" : snow >= 0.08 ? "MOD" : "LIGHT" };
  }
  if (rain > 0 || (precip > 0.005 && tempF > 32)) {
    return { sky: "overcast", precipType: "rain", label: "RAIN SHOWERS", color: "#38bdf8", rate: rain >= 0.08 ? "HEAVY" : "LIGHT" };
  }
  if (precip > 0.005 && tempF > 30 && tempF <= 32) {
    return { sky: "overcast", precipType: "sleet", label: "SLEET / MIX", color: "#ff7b00", rate: "LIGHT" };
  }

  if (code === 0 || (code == null && clouds != null && clouds < 20)) {
    return { sky: "clear", precipType: "none", label: "BLUEBIRD / CLEAR", color: "#ffd166", rate: "DRY" };
  }
  if (code === 1 || (code == null && clouds != null && clouds < 45)) {
    return { sky: "mostly_clear", precipType: "none", label: "MOSTLY SUNNY", color: "#ffd166", rate: "DRY" };
  }
  if (code === 2 || (code == null && clouds != null && clouds < 75)) {
    return { sky: "partly_cloudy", precipType: "none", label: "PARTLY CLOUDY", color: "#7dd3fc", rate: "DRY" };
  }
  return { sky: "overcast", precipType: "none", label: "OVERCAST / DRY", color: "#94a3b8", rate: "DRY" };
}

function getPreviewWeatherState(fxKey) {
  const map = {
    heavy_snow:    { sky: "overcast", precipType: "snow",  label: "HEAVY SNOW (PREVIEW)",       color: "#00e5ff", rate: "HEAVY" },
    snow:          { sky: "overcast", precipType: "snow",  label: "SNOWING (PREVIEW)",          color: "#00e5ff", rate: "MOD" },
    light_snow:    { sky: "overcast", precipType: "snow",  label: "LIGHT SNOW (PREVIEW)",       color: "#00e5ff", rate: "LIGHT" },
    bluebird:      { sky: "clear",    precipType: "none",  label: "BLUEBIRD / CLEAR (PREVIEW)", color: "#ffd166", rate: "DRY" },
    partly_cloudy: { sky: "partly_cloudy", precipType: "none", label: "PARTLY CLOUDY (PREVIEW)", color: "#7dd3fc", rate: "DRY" },
    fog:           { sky: "fog",      precipType: "none",  label: "SUMMIT FOG (PREVIEW)",       color: "#94a3b8", rate: "DRY" },
    sleet:         { sky: "overcast", precipType: "sleet", label: "SLEET / MIX (PREVIEW)",      color: "#ff7b00", rate: "HEAVY" },
    rain:          { sky: "overcast", precipType: "rain",  label: "RAIN SHOWERS (PREVIEW)",     color: "#38bdf8", rate: "HEAVY" },
    storm:         { sky: "storm",    precipType: "rain",  label: "THUNDERSTORM (PREVIEW)",     color: "#ff2a85", rate: "HEAVY" }
  };
  return map[fxKey] || null;
}

function renderSkyIconSvg(wx, x, y, scale = 1) {
  const s = scale;
  if (wx.sky === "clear" || wx.sky === "mostly_clear") {
    const rays = Array.from({ length: 8 }, (_, k) =>
      `<line x1="0" y1="-15" x2="0" y2="-11" stroke="#ffd166" stroke-width="2.2" stroke-linecap="round" transform="rotate(${k * 45})" />`
    ).join("");
    const smallCloud = wx.sky === "mostly_clear"
      ? `<path d="M 2,8 H 15 A 4,4 0 0 0 15,0 A 5.5,5.5 0 0 0 4.5,-1 A 4,4 0 0 0 2,8 Z" fill="#e2e8f0" opacity="0.92" />`
      : "";
    return `
      <g transform="translate(${x}, ${y}) scale(${s})">
        <g class="sky-sun-rays">${rays}</g>
        <circle cx="0" cy="0" r="8" fill="#ffd166" stroke="#ff7b00" stroke-width="1.5" />
        ${smallCloud}
      </g>`;
  }
  if (wx.sky === "partly_cloudy") {
    return `
      <g transform="translate(${x}, ${y}) scale(${s})">
        <g class="sky-sun-rays">
          <line x1="-5" y1="-16" x2="-5" y2="-12" stroke="#ffd166" stroke-width="2" stroke-linecap="round" />
          <line x1="-15" y1="-6" x2="-11" y2="-6" stroke="#ffd166" stroke-width="2" stroke-linecap="round" />
          <line x1="-12" y1="-13" x2="-9" y2="-10" stroke="#ffd166" stroke-width="2" stroke-linecap="round" />
        </g>
        <circle cx="-5" cy="-5" r="6.5" fill="#ffd166" />
        <g class="sky-cloud-drift">
          <path d="M -9,9 H 11 A 5,5 0 0 0 11,-1 A 7,7 0 0 0 -2,-2.5 A 5,5 0 0 0 -9,9 Z" fill="#cbd5e1" stroke="#0f172a" stroke-width="1" />
        </g>
      </g>`;
  }

  const cloudFill = wx.precipType === "snow" ? "#e0f2fe" : wx.precipType === "sleet" ? "#fed7aa" : "#94a3b8";
  let precipMarks = "";
  if (wx.precipType === "snow") {
    precipMarks = `
      <circle cx="-6" cy="13" r="1.8" fill="#00e5ff" />
      <circle cx="0"  cy="16" r="1.8" fill="#ffffff" />
      <circle cx="6"  cy="13" r="1.8" fill="#00e5ff" />`;
  } else if (wx.precipType === "sleet") {
    precipMarks = `
      <line x1="-6" y1="11" x2="-8" y2="16" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />
      <polygon points="0,11 -2.3,14 0,17 2.3,14" fill="#ff7b00" />
      <line x1="6" y1="11" x2="4" y2="16" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />`;
  } else if (wx.precipType === "rain") {
    precipMarks = `
      <line x1="-6" y1="11" x2="-8" y2="17" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />
      <line x1="0"  y1="11" x2="-2" y2="17" stroke="#00e5ff" stroke-width="1.8" stroke-linecap="round" />
      <line x1="6"  y1="11" x2="4"  y2="17" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />`;
  } else if (wx.sky === "fog") {
    precipMarks = `
      <line x1="-9" y1="12" x2="9" y2="12" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round" />
      <line x1="-7" y1="16" x2="7" y2="16" stroke="#64748b" stroke-width="1.8" stroke-linecap="round" />`;
  }

  return `
    <g transform="translate(${x}, ${y}) scale(${s})">
      <g class="sky-cloud-drift">
        <path d="M -11,8 H 11 A 5.5,5.5 0 0 0 11,-3 A 7.5,7.5 0 0 0 -3,-4.5 A 5.5,5.5 0 0 0 -11,8 Z" fill="${cloudFill}" />
      </g>
      ${precipMarks}
    </g>`;
}

function getWindIntensityStyle(speedMph, gustMph) {
  const peak = Math.max(speedMph || 0, (gustMph || 0) * 0.85);
  if (peak >= 45 || (gustMph || 0) >= 48) return { color: "#ff2a85", label: "EXTREME / HOLD", scale: 1.32 };
  if (peak >= 35 || (gustMph || 0) >= 38) return { color: "#ff7b00", label: "STRONG RIDGE", scale: 1.22 };
  if (peak >= 23) return { color: "#ffd166", label: "BREEZY", scale: 1.12 };
  if (peak >= 12) return { color: "#00e5ff", label: "MODERATE", scale: 1.02 };
  return { color: "#00f5a0", label: "LIGHT / CALM", scale: 0.92 };
}

function estimateSnowLineFt(baseElevFt, baseTempF, summitTempF, freezingLevelFt) {
  if (freezingLevelFt && !isNaN(freezingLevelFt)) {
    return Math.max(0, Math.round(freezingLevelFt - 900));
  }
  if (summitTempF <= 28 && baseTempF <= 31) return Math.max(800, baseElevFt - 600);
  if (summitTempF > 34) return 4800;
  const lapse = (baseTempF - summitTempF) / 2.0;
  if (lapse <= 0.5) return summitTempF <= 32 ? baseElevFt : 4500;
  const ftTo32 = ((baseTempF - 32) / lapse) * 1000;
  return Math.max(0, Math.round(baseElevFt + ftTo32 - 500));
}

// =============================================================================
// RESILIENT FETCH, CACHING & STATIC SNAPSHOT PIPELINE (ZERO-429 ARCHITECTURE)
// =============================================================================
async function fetchWithTimeout(url, opts = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...opts, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// Respects Retry-After and avoids cascading retries on HTTP 429
async function fetchJsonWithRetry(url, timeoutMs = 9000, retries = 1, headers = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const resp = await fetchWithTimeout(url, { headers }, timeoutMs);
      if (resp.status === 429) {
        const err = new Error("HTTP 429 (Rate limit active — using cache or wait 60s)");
        err.isRateLimit = true;
        throw err;
      }
      if (resp.status >= 500 && attempt < retries) {
        const jitter = 900 + Math.random() * 500;
        await new Promise((r) => setTimeout(r, jitter * (attempt + 1)));
        continue;
      }
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return await resp.json();
    } catch (err) {
      if (err.isRateLimit || attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  return null;
}

// Uses pre-baked NWS GYX grid URLs (cuts 18 NWS requests down to 5 deduplicated requests)
async function fetchAllNWSForecasts() {
  const headers = { "User-Agent": "HarwoodPowderHotline/5.0 (family-weather-app)" };
  const staticMeta = window.STATIC_NWS_META || {};
  const urlPromiseMap = new Map();

  function fetchForecastUrlOnce(url) {
    if (!urlPromiseMap.has(url)) {
      urlPromiseMap.set(
        url,
        fetchJsonWithRetry(url, 7000, 1, headers)
          .then((j) => (j && j.properties && Array.isArray(j.properties.periods) ? j.properties.periods : []))
          .catch(() => null)
      );
    }
    return urlPromiseMap.get(url);
  }

  const resortKeys = ["cannon", "waterville", "bretton"];
  const results = {};

  await Promise.all(resortKeys.map(async (rk) => {
    const meta = staticMeta[rk];
    if (meta && meta.summit && meta.base) {
      const [sumPeriods, basePeriods] = await Promise.all([
        fetchForecastUrlOnce(meta.summit.forecastUrl),
        fetchForecastUrlOnce(meta.base.forecastUrl)
      ]);
      results[rk] = {
        nwsSum: sumPeriods ? { ...meta.summit, periods: sumPeriods } : null,
        nwsBase: basePeriods ? { ...meta.base, periods: basePeriods } : null
      };
    } else {
      results[rk] = { nwsSum: null, nwsBase: null };
    }
  }));

  return results;
}

async function fetchAllResortsBatched() {
  const resortKeys = ["cannon", "waterville", "bretton"];
  const slots = [];
  resortKeys.forEach((rk) => {
    const resort = RESORTS[rk];
    resort.elevations.forEach((el) => slots.push({ resortKey: rk, resort, el }));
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

  // Run NWS (separate host) in parallel with sequential Open-Meteo calls
  const nwsPromise = fetchAllNWSForecasts();

  let gfsArray = null;
  let rateLimited = false;
  try {
    gfsArray = await fetchJsonWithRetry(gfsBatchUrl, 9000, 1);
  } catch (err) {
    if (err.isRateLimit) {
      rateLimited = true;
      throw err;
    }
  }

  if (!rateLimited && (!Array.isArray(gfsArray) || gfsArray.length !== slots.length)) {
    gfsArray = await fetchJsonWithRetry(stdBatchUrl, 9000, 1);
  }

  if (!Array.isArray(gfsArray) || gfsArray.length !== slots.length) {
    throw new Error("Open-Meteo GFS feed returned incomplete payload");
  }

  // Gentle 300ms spacing before RRFS batch
  await new Promise((r) => setTimeout(r, 300));
  const rrfsArray = await fetchJsonWithRetry(rrfsBatchUrl, 8500, 0).catch(() => null);
  const nwsResults = await nwsPromise;

  const packs = {};
  resortKeys.forEach((rk) => {
    packs[rk] = {
      resort: RESORTS[rk],
      nwsSummit: nwsResults[rk].nwsSum,
      nwsBase: nwsResults[rk].nwsBase,
      elevData: {}
    };
  });

  slots.forEach((slot, idx) => {
    const gfsItem = gfsArray[idx];
    const rrfsItem = Array.isArray(rrfsArray) ? rrfsArray[idx] : null;
    if (!gfsItem || !gfsItem.daily || !gfsItem.hourly) {
      throw new Error(`Model feed unavailable for ${slot.resort.shortName}`);
    }
    const hasValidRrfs = !!(
      rrfsItem &&
      rrfsItem.hourly &&
      Array.isArray(rrfsItem.hourly.temperature_2m) &&
      rrfsItem.hourly.temperature_2m.some((v) => v != null) &&
      rrfsItem.current &&
      rrfsItem.current.temperature_2m != null
    );
    packs[slot.resortKey].elevData[slot.el.id] = {
      rrfsUrl: rrfsBatchUrl,
      gfsUrl: gfsBatchUrl,
      rrfs: hasValidRrfs ? rrfsItem : null,
      gfs: gfsItem
    };
  });

  return packs;
}

// Re-attach RESORTS objects when hydrating from JSON/localStorage
function hydratePacks(rawPacks) {
  const out = {};
  ["cannon", "waterville", "bretton"].forEach((rk) => {
    if (rawPacks && rawPacks[rk]) {
      out[rk] = { ...rawPacks[rk], resort: RESORTS[rk] };
    }
  });
  return (out.cannon && out.waterville && out.bretton) ? out : null;
}

function serializePacksForCache(packs) {
  const slim = {};
  ["cannon", "waterville", "bretton"].forEach((rk) => {
    if (packs[rk]) {
      slim[rk] = {
        nwsSummit: packs[rk].nwsSummit,
        nwsBase: packs[rk].nwsBase,
        elevData: packs[rk].elevData
      };
    }
  });
  return slim;
}

async function tryLoadHostedSnapshot() {
  // file:// browsers block fetch('./data/telemetry.json'), so only attempt over http/https
  if (window.location.protocol === "file:") return null;
  try {
    const resp = await fetchWithTimeout("./data/telemetry.json?t=" + Math.floor(Date.now() / 60000), {}, 3500);
    if (!resp.ok) return null;
    const json = await resp.json();
    const packs = hydratePacks(json.packs);
    if (!packs || !json.generatedAt) return null;
    return { packs, generatedAt: json.generatedAt };
  } catch (_) {
    return null;
  }
}

function updateSyncBadge(text, cssClass) {
  const pill = document.getElementById("cache-status-pill");
  if (!pill) return;
  pill.textContent = text;
  pill.className = `cache-pill ${cssClass || ""}`;
}

function formatSyncTime(ts) {
  const d = new Date(ts);
  const ageMin = Math.max(0, Math.round((Date.now() - ts) / 60000));
  const timeStr = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    + " (" + d.toLocaleDateString([], { month: "short", day: "numeric" }) + ")";
  return ageMin === 0 ? `${timeStr} • just now` : `${timeStr} • ${ageMin}m ago`;
}

function startRefreshCooldown() {
  lastLiveFetchAt = Date.now();
  const btn = document.getElementById("refresh-btn");
  if (cooldownTimer) clearInterval(cooldownTimer);
  const tick = () => {
    const rem = Math.ceil((REFRESH_COOLDOWN_MS - (Date.now() - lastLiveFetchAt)) / 1000);
    if (rem > 0) {
      btn.disabled = true;
      btn.textContent = `Refresh (${rem}s)`;
    } else {
      clearInterval(cooldownTimer);
      cooldownTimer = null;
      btn.disabled = false;
      btn.textContent = "Refresh All Peaks";
    }
  };
  tick();
  cooldownTimer = setInterval(tick, 1000);
}

function applyPacksAndRender(packs, ts, sourceLabel, badgeClass) {
  store.cannon = packs.cannon;
  store.waterville = packs.waterville;
  store.bretton = packs.bretton;
  lastSyncTimestamp = ts;
  lastSyncSource = sourceLabel;
  updateSyncBadge(sourceLabel, badgeClass);
  document.getElementById("last-updated").textContent = "SYNC: " + formatSyncTime(ts);
  renderCurrentView();
}

async function loadAllData({ forceLive = false } = {}) {
  const btn = document.getElementById("refresh-btn");
  const mockBtn = document.getElementById("toggle-mock-btn");
  if (mockBtn) {
    mockBtn.textContent = mockMode ? "Disable Mock Mode (Go Live)" : "Enable Mock Mode (0 API Calls)";
  }

  // 1. Mock / Dev Snapshot Mode -> 0 network requests!
  if (mockMode && typeof window.buildMockTelemetryPacks === "function") {
    const mockPacks = window.buildMockTelemetryPacks(RESORTS);
    applyPacksAndRender(mockPacks, Date.now(), "MOCK DATA", "is-mock");
    return;
  }

  // 2. LocalStorage cache check (for fast zero-429 reloads!)
  const cached = safeGetLocal(STORAGE_KEYS.WEATHER_CACHE);
  const cachedPacks = cached ? hydratePacks(cached.packs) : null;
  const cacheAge = cached && cached.savedAt ? (Date.now() - cached.savedAt) : Infinity;

  if (!forceLive) {
    // 2a. Hosted static telemetry.json snapshot (preferred when deployed on GitHub Pages)
    const snap = await tryLoadHostedSnapshot();
    if (snap && (Date.now() - snap.generatedAt) <= SNAPSHOT_MAX_AGE_MS) {
      applyPacksAndRender(snap.packs, snap.generatedAt, "SNAPSHOT", "is-live");
      safeSetLocal(STORAGE_KEYS.WEATHER_CACHE, {
        savedAt: snap.generatedAt,
        packs: serializePacksForCache(snap.packs)
      });
      return;
    }

    // 2b. Fresh localStorage cache (<= 20 min)
    if (cachedPacks && cacheAge <= CACHE_TTL_MS) {
      applyPacksAndRender(cachedPacks, cached.savedAt, "CACHED", "is-cached");
      return;
    }
  }

  // 3. Live upstream fetch
  btn.disabled = true;
  btn.textContent = "SYNCING 3 PEAKS...";

  try {
    const packs = await fetchAllResortsBatched();
    const now = Date.now();
    safeSetLocal(STORAGE_KEYS.WEATHER_CACHE, {
      savedAt: now,
      packs: serializePacksForCache(packs)
    });
    applyPacksAndRender(packs, now, "LIVE", "is-live");
    startRefreshCooldown();
  } catch (err) {
    // Graceful fallback: show last valid cache rather than an empty error screen!
    if (cachedPacks) {
      applyPacksAndRender(cachedPacks, cached.savedAt, "STALE CACHE", "is-stale");
      const condEl = document.getElementById("hero-cond-label");
      const detEl = document.getElementById("alert-detail");
      if (condEl) condEl.textContent = "Showing Cached Forecast (" + err.message + ")";
      if (detEl) detEl.textContent = "Live weather server is temporarily busy. Cached mountain telemetry remains active.";
    } else {
      updateSyncBadge("ERROR", "is-stale");
      const condEl = document.getElementById("hero-cond-label");
      const detEl = document.getElementById("alert-detail");
      if (condEl) condEl.textContent = "Sync Error: " + err.message;
      if (detEl) detEl.textContent = "Upstream weather server temporarily busy. Wait 60s to retry, or open Info & Test Tools to enable Mock Mode.";
    }
    btn.disabled = false;
    btn.textContent = "Refresh All Peaks";
  }
}

function handleManualRefresh(bypassCooldown = false) {
  if (mockMode) {
    mockMode = false;
  }
  const elapsed = Date.now() - lastLiveFetchAt;
  if (!bypassCooldown && lastLiveFetchAt > 0 && elapsed < REFRESH_COOLDOWN_MS) {
    return;
  }
  loadAllData({ forceLive: true });
}

function toggleMockMode() {
  mockMode = !mockMode;
  loadAllData({ forceLive: false });
}

function setWeatherFxOverride(fxKey, jumpToMountain = false) {
  weatherFxOverride = fxKey || "auto";
  const sel = document.getElementById("fx-preview-select");
  if (sel) sel.value = weatherFxOverride;
  const exitBtn = document.getElementById("exit-fx-preview-btn");
  if (exitBtn) exitBtn.classList.toggle("hidden", weatherFxOverride === "auto");

  if (jumpToMountain && (activeView === "sources" || activeView === "pick")) {
    switchView("cannon");
  } else {
    renderCurrentView();
  }
}

// =============================================================================
// VIEW & LAYER NAVIGATION
// =============================================================================
function switchView(viewId) {
  const prevView = activeView;
  activeView = viewId;
  if (typeof stopMapPlaybackTimer === "function") stopMapPlaybackTimer();
  savePreferences();
  if (prevView !== viewId) {
    trackEvent("view_changed", { view: viewId });
  }

  const mobileViewSel = document.getElementById("mobile-view-select");
  if (mobileViewSel && mobileViewSel.value !== viewId) mobileViewSel.value = viewId;

  if (["cannon", "waterville", "bretton"].includes(viewId)) {
    activeCamPreset = "base";
    const mobileCamSel = document.getElementById("mobile-cam-select");
    if (mobileCamSel) mobileCamSel.value = "base";
    ["iso", "base", "top", "side"].forEach((id) => {
      const b = document.getElementById("cam-" + id);
      if (b) b.classList.toggle("active", id === "base");
    });
  }
  ["cannon", "waterville", "bretton", "pick", "sources", "share"].forEach((id) => {
    const btn = document.getElementById("tab-" + id);
    if (btn) btn.classList.toggle("active", id === viewId);
  });

  document.getElementById("resort-view").classList.toggle("hidden", viewId === "pick" || viewId === "sources" || viewId === "share");
  document.getElementById("pick-view").classList.toggle("hidden", viewId !== "pick");
  document.getElementById("sources-view").classList.toggle("hidden", viewId !== "sources");
  const shareView = document.getElementById("share-view");
  if (shareView) shareView.classList.toggle("hidden", viewId !== "share");

  renderCurrentView();
}

function copyShareLink() {
  const url = "https://doowrah-sys.github.io/powder-hotline/";
  const btn = document.getElementById("copy-share-link-btn");
  const markCopied = () => {
    trackEvent("share_link_copied", { url });
    if (!btn) return;
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = "Copy Link"; }, 2000);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(markCopied).catch(() => {
      fallbackCopyText(url);
      markCopied();
    });
  } else {
    fallbackCopyText(url);
    markCopied();
  }
}

function fallbackCopyText(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); } catch (_) {}
  document.body.removeChild(ta);
}

function setTopoLayer(layer) {
  if (layer !== "opentopomap" && layer !== "usgs") return;
  activeTopoLayer = layer;
  savePreferences();
  syncTopoButtons();
  trackEvent("topo_layer_switched", { layer, resort: activeView });
  if (activeView !== "pick" && activeView !== "sources" && store[activeView]) {
    renderMountainProfileOverlay(store[activeView]);
  }
}

function syncTopoButtons() {
  const otmBtn = document.getElementById("topo-opentopomap");
  const usgsBtn = document.getElementById("topo-usgs");
  if (otmBtn) otmBtn.classList.toggle("active", activeTopoLayer === "opentopomap");
  if (usgsBtn) usgsBtn.classList.toggle("active", activeTopoLayer === "usgs");
}

function syncLiftToggleButton() {
  const btn = document.getElementById("toggle-lift-names");
  if (!btn) return;
  btn.textContent = showLiftNames ? "Lift Names: On" : "Lift Names: Off";
  btn.classList.toggle("active", showLiftNames);
}

function toggleLiftNames() {
  showLiftNames = !showLiftNames;
  savePreferences();
  syncLiftToggleButton();
}

// =============================================================================
// IMMERSIVE FULL-VIEWPORT ATMOSPHERE ENGINE (SKY, CLOUDS, SNOW, RAIN, FOG, SUN)
// Fills the entire blank sky & depth of the 3D topo window!
// =============================================================================
function createAtmosphereEngine() {
  const wrap = document.getElementById("mountain-profile-container");
  const bgCanvas = document.getElementById("atmosphere-fx-canvas");
  const fgCanvas = document.getElementById("atmosphere-fg-canvas");
  if (!wrap || !bgCanvas || !fgCanvas) return null;

  const bgCtx = bgCanvas.getContext("2d");
  const fgCtx = fgCanvas.getContext("2d");

  let width = wrap.clientWidth || 960;
  let height = 415;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let state = {
    sky: "partly_cloudy",
    precipType: "none",
    rate: "DRY",
    windSpeed: 14,
    targetWindSpeed: 14,
    windScreenX: 0.4,
    targetWindScreenX: 0.4,
    isNight: false,
    nightBlend: 0,
    targetNightBlend: 0,
    sunAlpha: 0,
    targetSunAlpha: 0,
    mistAlpha: 0,
    targetMistAlpha: 0
  };

  let bgParticles = [];
  let fgParticles = [];
  let glints = [];
  let clouds = [];
  let activePrecipType = "none";
  let precipAlpha = 0;
  let targetPrecipAlpha = 0;
  let precipFadeSpeed = 1.6;
  let pendingPrecip = null;
  let flashAlpha = 0;
  let nextFlashIn = 4.5;
  let elapsed = 0;

  function syncSize() {
    const mount = document.getElementById("terrain-3d-mount");
    width = (mount && mount.clientWidth) || wrap.clientWidth || 960;
    height = (mount && mount.clientHeight) || 415;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    [bgCanvas, fgCanvas].forEach((c) => {
      c.width = Math.max(1, Math.round(width * dpr));
      c.height = Math.max(1, Math.round(height * dpr));
    });
  }

  function makeCloud(isFog, sky, fadeIn) {
    const targetAlpha = isFog
      ? 0.14 + Math.random() * 0.14
      : sky === "mostly_clear"
        ? 0.10 + Math.random() * 0.08
        : sky === "partly_cloudy"
          ? 0.14 + Math.random() * 0.12
          : 0.20 + Math.random() * 0.16;
    return {
      x: Math.random() * (width + 320) - 160,
      y: isFog
        ? height * (0.08 + Math.random() * 0.72)
        : height * (0.04 + Math.random() * 0.36),
      rx: (isFog ? 130 : 85) + Math.random() * 145,
      ry: (isFog ? 44 : 26) + Math.random() * 38,
      baseSpeed: 8 + Math.random() * 16,
      curAlpha: fadeIn ? 0 : targetAlpha,
      targetAlpha,
      phase: Math.random() * Math.PI * 2
    };
  }

  function makePrecipParticle(type, isFg, idx, fadeIn) {
    if (type === "snow") {
      return isFg
        ? {
            x: Math.random() * width,
            y: Math.random() * height,
            r: 2.0 + Math.random() * 3.4,
            vy: 42 + Math.random() * 58,
            swayAmp: 18 + Math.random() * 28,
            swayFreq: 0.9 + Math.random() * 1.6,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.55 + Math.random() * 0.40,
            fade: fadeIn ? 0 : 1,
            fadingOut: false,
            tint: idx % 4 === 0 ? "#b8f2ff" : "#ffffff"
          }
        : {
            x: Math.random() * width,
            y: Math.random() * height,
            r: 1.0 + Math.random() * 1.8,
            vy: 24 + Math.random() * 34,
            swayAmp: 12 + Math.random() * 20,
            swayFreq: 0.7 + Math.random() * 1.4,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.32 + Math.random() * 0.42,
            fade: fadeIn ? 0 : 1,
            fadingOut: false
          };
    }
    if (type === "rain") {
      return isFg
        ? {
            x: Math.random() * width,
            y: Math.random() * height,
            len: 16 + Math.random() * 18,
            vy: 420 + Math.random() * 220,
            alpha: 0.38 + Math.random() * 0.34,
            fade: fadeIn ? 0 : 1,
            fadingOut: false
          }
        : {
            x: Math.random() * width,
            y: Math.random() * height,
            len: 10 + Math.random() * 12,
            vy: 290 + Math.random() * 180,
            alpha: 0.24 + Math.random() * 0.24,
            fade: fadeIn ? 0 : 1,
            fadingOut: false
          };
    }
    // sleet
    return isFg
      ? {
          x: Math.random() * width,
          y: Math.random() * height,
          kind: idx % 2 === 0 ? "pellet" : "streak",
          r: 2.0 + Math.random() * 1.8,
          len: 13 + Math.random() * 10,
          vy: 260 + Math.random() * 160,
          alpha: 0.55 + Math.random() * 0.35,
          fade: fadeIn ? 0 : 1,
          fadingOut: false
        }
      : {
          x: Math.random() * width,
          y: Math.random() * height,
          kind: idx % 2 === 0 ? "pellet" : "streak",
          r: 1.4 + Math.random() * 1.5,
          len: 10 + Math.random() * 8,
          vy: 190 + Math.random() * 140,
          alpha: 0.35 + Math.random() * 0.30,
          fade: fadeIn ? 0 : 1,
          fadingOut: false
        };
  }

  function getTargetPrecipCounts(type, rate) {
    const densityScale = width <= 640 ? 0.68 : 1.0;
    if (type === "snow") {
      return {
        bg: Math.round((rate === "HEAVY" ? 130 : rate === "MOD" ? 80 : 45) * densityScale),
        fg: Math.round((rate === "HEAVY" ? 95 : rate === "MOD" ? 55 : 30) * densityScale)
      };
    }
    if (type === "rain") {
      return {
        bg: Math.round((rate === "HEAVY" ? 110 : rate === "MOD" ? 70 : 42) * densityScale),
        fg: Math.round((rate === "HEAVY" ? 75 : rate === "MOD" ? 45 : 26) * densityScale)
      };
    }
    if (type === "sleet") {
      return {
        bg: Math.round(75 * densityScale),
        fg: Math.round(55 * densityScale)
      };
    }
    return { bg: 0, fg: 0 };
  }

  function ensureGlints() {
    if (glints.length > 0) return;
    const densityScale = width <= 640 ? 0.68 : 1.0;
    const glintCount = Math.round(28 * densityScale);
    for (let i = 0; i < glintCount; i++) {
      glints.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.65,
        r: 0.9 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        freq: 1.2 + Math.random() * 2.2
      });
    }
  }

  function spawnPrecipPool(type, rate, fadeIn) {
    bgParticles = [];
    fgParticles = [];
    const counts = getTargetPrecipCounts(type, rate);
    for (let i = 0; i < counts.bg; i++) bgParticles.push(makePrecipParticle(type, false, i, fadeIn));
    for (let i = 0; i < counts.fg; i++) fgParticles.push(makePrecipParticle(type, true, i, fadeIn));
  }

  function adjustPrecipPoolSmooth(type, rate) {
    const counts = getTargetPrecipCounts(type, rate);
    const tuneList = (list, targetN, isFg) => {
      let alive = 0;
      for (let i = 0; i < list.length; i++) {
        if (alive < targetN) {
          list[i].fadingOut = false;
          alive++;
        } else {
          list[i].fadingOut = true;
        }
      }
      while (alive < targetN) {
        list.push(makePrecipParticle(type, isFg, list.length, true));
        alive++;
      }
    };
    tuneList(bgParticles, counts.bg, false);
    tuneList(fgParticles, counts.fg, true);
  }

  function reconcileClouds(smooth) {
    let targetCount = 0;
    if (state.sky === "mostly_clear") targetCount = 3;
    else if (state.sky === "partly_cloudy") targetCount = 7;
    else if (state.sky === "overcast" || state.sky === "storm" || state.precipType !== "none") targetCount = 11;
    else if (state.sky === "fog") targetCount = 14;
    const isFog = state.sky === "fog";

    if (!smooth) {
      clouds = [];
      for (let i = 0; i < targetCount; i++) clouds.push(makeCloud(isFog, state.sky, false));
      return;
    }

    let kept = 0;
    for (let i = 0; i < clouds.length; i++) {
      if (kept < targetCount) {
        clouds[i].targetAlpha = isFog
          ? 0.18 + (i % 3) * 0.04
          : state.sky === "mostly_clear"
            ? 0.11 + (i % 3) * 0.025
            : state.sky === "partly_cloudy"
              ? 0.16 + (i % 3) * 0.03
              : 0.22 + (i % 3) * 0.04;
        kept++;
      } else {
        clouds[i].targetAlpha = 0;
      }
    }
    while (kept < targetCount) {
      clouds.push(makeCloud(isFog, state.sky, true));
      kept++;
    }
  }

  function configure(wx, windSpeedMph, windDirFromDeg, nightFactor = 0, smooth = false) {
    const newSky = wx.sky || "overcast";
    const newPrecip = wx.precipType || "none";
    const newRate = wx.rate || "DRY";
    const numNight = typeof nightFactor === "boolean" ? (nightFactor ? 1 : 0) : Math.max(0, Math.min(1, Number(nightFactor) || 0));

    state.sky = newSky;
    state.precipType = newPrecip;
    state.rate = newRate;
    state.targetWindSpeed = Math.max(4, windSpeedMph || 12);
    state.targetNightBlend = numNight;
    state.isNight = numNight >= 0.55;
    state.targetSunAlpha = (newSky === "clear" || newSky === "mostly_clear") ? 1 : (newSky === "partly_cloudy" ? 0.5 : 0);
    state.targetMistAlpha = (newSky === "fog" && newPrecip === "none") ? 1 : 0;

    // Map meteorological wind blow-to direction to gentle horizontal screen drift (-1..1)
    const blowToRad = (((windDirFromDeg + 180) % 360) * Math.PI) / 180;
    state.targetWindScreenX = Math.sin(blowToRad) * Math.min(1.6, 0.35 + state.targetWindSpeed / 26);

    const skyClass = newPrecip === "snow"
      ? "sky-snow"
      : newPrecip === "sleet"
        ? "sky-sleet"
        : newPrecip === "rain"
          ? (newSky === "storm" ? "sky-storm" : "sky-rain")
          : `sky-${newSky}`;
    const nextClass = `mountain-canvas-wrap ${skyClass}${state.isNight ? " is-night" : ""}`;
    if (wrap.className !== nextClass) wrap.className = nextClass;

    if (!smooth) {
      syncSize();
      state.windSpeed = state.targetWindSpeed;
      state.windScreenX = state.targetWindScreenX;
      state.nightBlend = state.targetNightBlend;
      state.sunAlpha = state.targetSunAlpha;
      state.mistAlpha = state.targetMistAlpha;
      pendingPrecip = null;
      activePrecipType = newPrecip;
      precipAlpha = newPrecip === "none" ? 0 : 1;
      targetPrecipAlpha = precipAlpha;
      ensureGlints();
      reconcileClouds(false);
      if (newPrecip !== "none") {
        spawnPrecipPool(newPrecip, newRate, false);
      } else {
        bgParticles = [];
        fgParticles = [];
      }
      return;
    }

    // Smooth live/playback transition — preserve drifting clouds & falling particles!
    ensureGlints();
    reconcileClouds(true);

    if (newPrecip === activePrecipType) {
      pendingPrecip = null;
      if (newPrecip !== "none") {
        targetPrecipAlpha = 1;
        precipFadeSpeed = 1.8;
        adjustPrecipPoolSmooth(newPrecip, newRate);
      } else {
        targetPrecipAlpha = 0;
      }
    } else if (newPrecip === "none") {
      // Snow/rain stopping: let existing particles drift and fade smoothly to 0
      pendingPrecip = null;
      targetPrecipAlpha = 0;
      precipFadeSpeed = 1.55;
    } else if (activePrecipType === "none" || precipAlpha <= 0.04) {
      // Starting fresh precip from dry sky: spawn & fade smoothly in
      pendingPrecip = null;
      activePrecipType = newPrecip;
      spawnPrecipPool(newPrecip, newRate, false);
      precipAlpha = 0;
      targetPrecipAlpha = 1;
      precipFadeSpeed = 1.65;
    } else {
      // Phase change (e.g. Snow -> Sleet or Sleet -> Rain): fast smooth crossfade!
      pendingPrecip = { type: newPrecip, rate: newRate };
      targetPrecipAlpha = 0;
      precipFadeSpeed = 3.4;
    }
  }

  function drawSunBackdrop(ctx, alphaScale) {
    if (alphaScale <= 0.01) return;
    const sunX = width * 0.70;
    const sunY = height * 0.20;
    const pulse = 1 + Math.sin(elapsed * 0.9) * 0.04;
    const outerR = Math.min(width, height) * 0.42 * pulse;
    const dayWeight = (1 - state.nightBlend) * alphaScale;
    const moonWeight = state.nightBlend * alphaScale;

    if (dayWeight > 0.01) {
      ctx.save();
      ctx.globalAlpha = dayWeight;
      const halo = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, outerR);
      halo.addColorStop(0, "rgba(255, 240, 180, 0.55)");
      halo.addColorStop(0.22, "rgba(255, 209, 102, 0.24)");
      halo.addColorStop(0.55, "rgba(56, 189, 248, 0.08)");
      halo.addColorStop(1, "rgba(14, 42, 84, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      if (alphaScale > 0.65) {
        ctx.save();
        ctx.translate(sunX, sunY);
        ctx.rotate(elapsed * 0.04);
        const rayCount = 10;
        for (let i = 0; i < rayCount; i++) {
          ctx.rotate((Math.PI * 2) / rayCount);
          const grad = ctx.createLinearGradient(0, 0, outerR * 0.9, 0);
          grad.addColorStop(0, "rgba(255, 224, 130, 0.14)");
          grad.addColorStop(1, "rgba(255, 224, 130, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, -3);
          ctx.lineTo(outerR * 0.9, -18);
          ctx.lineTo(outerR * 0.9, 18);
          ctx.lineTo(0, 3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        ctx.beginPath();
        ctx.arc(sunX, sunY, 16, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 244, 204, 0.85)";
        ctx.fill();
      }
      ctx.restore();
    }

    if (moonWeight > 0.01) {
      ctx.save();
      ctx.globalAlpha = moonWeight;
      const moonHalo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, outerR * 0.75);
      moonHalo.addColorStop(0, "rgba(210, 232, 255, 0.36)");
      moonHalo.addColorStop(0.28, "rgba(125, 175, 235, 0.14)");
      moonHalo.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = moonHalo;
      ctx.fillRect(0, 0, width, height);

      if (alphaScale > 0.65) {
        ctx.beginPath();
        ctx.arc(sunX, sunY, 12, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(226, 240, 255, 0.82)";
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawClouds(ctx, dt) {
    if (!clouds.length) return;
    const dir = state.windScreenX >= 0 ? 1 : -1;
    const speedMul = 0.6 + state.windSpeed / 30;
    let rgb = "203, 213, 225";
    if (activePrecipType === "snow") rgb = "198, 224, 248";
    else if (activePrecipType === "rain" || state.sky === "storm") rgb = "100, 116, 139";
    else if (state.sky === "fog") rgb = "216, 228, 240";

    const fadeStep = dt * 0.32;
    for (let i = clouds.length - 1; i >= 0; i--) {
      const c = clouds[i];
      if (c.curAlpha < c.targetAlpha) c.curAlpha = Math.min(c.targetAlpha, c.curAlpha + fadeStep);
      else if (c.curAlpha > c.targetAlpha) c.curAlpha = Math.max(c.targetAlpha, c.curAlpha - fadeStep);

      if (c.targetAlpha <= 0 && c.curAlpha <= 0.003) {
        clouds.splice(i, 1);
        continue;
      }

      c.x += dir * c.baseSpeed * speedMul * dt;
      if (dir > 0 && c.x - c.rx > width + 40) c.x = -c.rx - 30;
      if (dir < 0 && c.x + c.rx < -40) c.x = width + c.rx + 30;

      const bobY = c.y + Math.sin(elapsed * 0.35 + c.phase) * 4;
      const a = c.curAlpha;
      const g = ctx.createRadialGradient(c.x, bobY, c.ry * 0.15, c.x, bobY, c.rx);
      g.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
      g.addColorStop(0.55, `rgba(${rgb}, ${(a * 0.45).toFixed(3)})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);

      ctx.save();
      ctx.translate(c.x, bobY);
      ctx.scale(1, c.ry / c.rx);
      ctx.beginPath();
      ctx.arc(0, 0, c.rx, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    }
  }

  function stepSnow(ctx, list, dt, isFg, globalAlpha) {
    const windVx = state.windScreenX * (isFg ? 62 : 34);
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      if (p.fadingOut) {
        p.fade -= dt * 1.4;
        if (p.fade <= 0.01) {
          list.splice(i, 1);
          continue;
        }
      } else if (p.fade < 1) {
        p.fade = Math.min(1, p.fade + dt * 1.6);
      }

      p.phase += p.swayFreq * dt;
      p.x += (windVx + Math.sin(p.phase) * p.swayAmp) * dt;
      p.y += p.vy * dt;

      if (p.y > height + 10) {
        p.y = -10;
        p.x = Math.random() * width;
      }
      if (p.x > width + 12) p.x = -12;
      if (p.x < -12) p.x = width + 12;

      const a = p.alpha * p.fade * globalAlpha;
      if (a <= 0.005) continue;
      if (isFg && p.r > 2.6) {
        const g = ctx.createRadialGradient(p.x, p.y, 0.2, p.x, p.y, p.r * 1.45);
        g.addColorStop(0, `rgba(255, 255, 255, ${a.toFixed(3)})`);
        g.addColorStop(0.5, `rgba(186, 240, 255, ${(a * 0.55).toFixed(3)})`);
        g.addColorStop(1, "rgba(186, 240, 255, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 1.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = isFg
          ? `rgba(235, 249, 255, ${a.toFixed(3)})`
          : `rgba(205, 232, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function stepRain(ctx, list, dt, isFg, globalAlpha) {
    const slantVx = state.windScreenX * (isFg ? 150 : 95);
    ctx.lineCap = "round";
    ctx.lineWidth = isFg ? 1.5 : 1.0;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      if (p.fadingOut) {
        p.fade -= dt * 1.6;
        if (p.fade <= 0.01) {
          list.splice(i, 1);
          continue;
        }
      } else if (p.fade < 1) {
        p.fade = Math.min(1, p.fade + dt * 1.8);
      }

      p.x += slantVx * dt;
      p.y += p.vy * dt;
      if (p.y > height + 24) {
        p.y = -24;
        p.x = Math.random() * width;
      }
      if (p.x > width + 24) p.x = -24;
      if (p.x < -24) p.x = width + 24;

      const a = p.alpha * p.fade * globalAlpha;
      if (a <= 0.005) continue;
      const dx = (slantVx / p.vy) * p.len;
      ctx.strokeStyle = isFg
        ? `rgba(125, 211, 252, ${a.toFixed(3)})`
        : `rgba(56, 189, 248, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + dx, p.y + p.len);
      ctx.stroke();
    }
  }

  function stepSleet(ctx, list, dt, isFg, globalAlpha) {
    const slantVx = state.windScreenX * (isFg ? 105 : 65);
    ctx.lineCap = "round";
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      if (p.fadingOut) {
        p.fade -= dt * 1.6;
        if (p.fade <= 0.01) {
          list.splice(i, 1);
          continue;
        }
      } else if (p.fade < 1) {
        p.fade = Math.min(1, p.fade + dt * 1.8);
      }

      p.x += slantVx * dt;
      p.y += p.vy * dt;
      if (p.y > height + 16) {
        p.y = -16;
        p.x = Math.random() * width;
      }
      if (p.x > width + 16) p.x = -16;
      if (p.x < -16) p.x = width + 16;

      const a = p.alpha * p.fade * globalAlpha;
      if (a <= 0.005) continue;
      if (p.kind === "pellet") {
        ctx.fillStyle = `rgba(255, 196, 128, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const dx = (slantVx / p.vy) * p.len;
        ctx.lineWidth = isFg ? 1.4 : 1.0;
        ctx.strokeStyle = `rgba(125, 211, 252, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + dx, p.y + p.len);
        ctx.stroke();
      }
    }
  }

  function step(dt) {
    elapsed += dt;

    // Smoothly interpolate wind, twilight, sun/moon glow, mist, and precip opacity!
    const k = Math.min(1, dt * 3.5);
    state.windSpeed += (state.targetWindSpeed - state.windSpeed) * k;
    state.windScreenX += (state.targetWindScreenX - state.windScreenX) * k;
    state.nightBlend += (state.targetNightBlend - state.nightBlend) * Math.min(1, dt * 2.6);
    state.sunAlpha += (state.targetSunAlpha - state.sunAlpha) * Math.min(1, dt * 2.4);
    state.mistAlpha += (state.targetMistAlpha - state.mistAlpha) * Math.min(1, dt * 2.2);

    if (precipAlpha < targetPrecipAlpha) {
      precipAlpha = Math.min(targetPrecipAlpha, precipAlpha + dt * precipFadeSpeed);
    } else if (precipAlpha > targetPrecipAlpha) {
      precipAlpha = Math.max(targetPrecipAlpha, precipAlpha - dt * precipFadeSpeed);
    }

    if (pendingPrecip && precipAlpha <= 0.04) {
      activePrecipType = pendingPrecip.type;
      spawnPrecipPool(pendingPrecip.type, pendingPrecip.rate, false);
      pendingPrecip = null;
      targetPrecipAlpha = 1;
      precipFadeSpeed = 2.4;
    } else if (!pendingPrecip && targetPrecipAlpha <= 0 && precipAlpha <= 0.01 && activePrecipType !== "none") {
      activePrecipType = "none";
      bgParticles = [];
      fgParticles = [];
    }

    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgCtx.clearRect(0, 0, width, height);
    fgCtx.clearRect(0, 0, width, height);

    // Smooth dawn/dusk/night sky darkening veil
    if (state.nightBlend > 0.01) {
      const nightGrad = bgCtx.createLinearGradient(0, 0, 0, height);
      nightGrad.addColorStop(0, `rgba(3, 7, 18, ${(state.nightBlend * 0.52).toFixed(3)})`);
      nightGrad.addColorStop(1, `rgba(7, 14, 30, ${(state.nightBlend * 0.28).toFixed(3)})`);
      bgCtx.fillStyle = nightGrad;
      bgCtx.fillRect(0, 0, width, height);
    }

    // 1. Background sky effects (sun/moon glow + twinkling alpine sky shimmer/stars)
    if (state.sunAlpha > 0.01) {
      drawSunBackdrop(bgCtx, state.sunAlpha);
      if (state.sunAlpha > 0.55) {
        const starAlphaMul = (state.sunAlpha - 0.55) / 0.45;
        for (let i = 0; i < glints.length; i++) {
          const g = glints[i];
          const a = (0.12 + 0.35 * (0.5 + 0.5 * Math.sin(elapsed * g.freq + g.phase))) * starAlphaMul;
          bgCtx.fillStyle = `rgba(224, 247, 255, ${a.toFixed(3)})`;
          bgCtx.beginPath();
          bgCtx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
          bgCtx.fill();
        }
      }
    }

    drawClouds(bgCtx, dt);

    if (state.sky === "storm") {
      nextFlashIn -= dt;
      if (nextFlashIn <= 0) {
        flashAlpha = 0.28 + Math.random() * 0.22;
        nextFlashIn = 3.5 + Math.random() * 6.5;
      }
      if (flashAlpha > 0.005) {
        bgCtx.fillStyle = `rgba(216, 232, 255, ${flashAlpha.toFixed(3)})`;
        bgCtx.fillRect(0, 0, width, height * 0.65);
        flashAlpha = Math.max(0, flashAlpha - dt * 1.4);
      }
    }

    // 2. Precipitation layers across the full window (behind & in front of 3D terrain)
    if (precipAlpha > 0.01) {
      if (activePrecipType === "snow") {
        stepSnow(bgCtx, bgParticles, dt, false, precipAlpha);
        stepSnow(fgCtx, fgParticles, dt, true, precipAlpha);
      } else if (activePrecipType === "rain") {
        stepRain(bgCtx, bgParticles, dt, false, precipAlpha);
        stepRain(fgCtx, fgParticles, dt, true, precipAlpha);
      } else if (activePrecipType === "sleet") {
        stepSleet(bgCtx, bgParticles, dt, false, precipAlpha);
        stepSleet(fgCtx, fgParticles, dt, true, precipAlpha);
      }
    }

    if (state.mistAlpha > 0.01) {
      const mistGrad = fgCtx.createLinearGradient(0, 0, 0, height);
      mistGrad.addColorStop(0, `rgba(203, 213, 225, ${(0.20 * state.mistAlpha).toFixed(3)})`);
      mistGrad.addColorStop(0.45, `rgba(203, 213, 225, ${(0.10 * state.mistAlpha).toFixed(3)})`);
      mistGrad.addColorStop(1, `rgba(15, 23, 42, ${(0.02 * state.mistAlpha).toFixed(3)})`);
      fgCtx.fillStyle = mistGrad;
      fgCtx.fillRect(0, 0, width, height);
    }
  }

  return { configure, syncSize, step };
}

// =============================================================================
// 3D COPERNICUS 90M DEM TERRAIN & TOPO MAP ENGINE (THREE.JS)
// =============================================================================
async function fetchResortDEM(resort) {
  // 1. Instant pre-baked 24x24 Copernicus GLO-90 DEM (0 API calls!)
  if (window.STATIC_DEM_DATA && window.STATIC_DEM_DATA[resort.id]) {
    demCache[resort.id] = window.STATIC_DEM_DATA[resort.id];
    return demCache[resort.id];
  }
  if (demCache[resort.id] && demCache[resort.id].isRealDEM) {
    return demCache[resort.id];
  }

  // Fallback synthetic relief (never permanently cached as real DEM)
  const centerLat = (resort.summitCoords.lat + resort.baseCoords.lat) / 2;
  const centerLon = (resort.summitCoords.lon + resort.baseCoords.lon) / 2;
  const spanLat = (resort.demSpan && resort.demSpan.lat) || 0.032;
  const spanLon = (resort.demSpan && resort.demSpan.lon) || 0.042;
  const gridN = 24;
  const fallback = [];
  for (let r = 0; r < gridN; r++) {
    for (let c = 0; c < gridN; c++) {
      const nx = (c / (gridN - 1)) * 2 - 1;
      const nz = (r / (gridN - 1)) * 2 - 1;
      const h = resort.elevations[2].meters + (resort.elevations[0].meters - resort.elevations[2].meters) * Math.exp(-(nx * nx + nz * nz) * 2.4);
      fallback.push(h);
    }
  }
  return { gridN, centerLat, centerLon, spanLat, spanLon, elevMeters: fallback, isRealDEM: false };
}

// Exact Web Mercator projection matching the draped OpenTopoMap / USGS canvas UVs pixel-for-pixel
function latLonToSceneXZ(lat, lon, dem) {
  const worldSize = 14;
  const minLat = dem.centerLat - dem.spanLat / 2;
  const maxLat = dem.centerLat + dem.spanLat / 2;
  const minLon = dem.centerLon - dem.spanLon / 2;
  const maxLon = dem.centerLon + dem.spanLon / 2;
  const u = (lon - minLon) / (maxLon - minLon);
  const yTop = latLonToTile(maxLat, minLon, 13).y;
  const yBot = latLonToTile(minLat, maxLon, 13).y;
  const yPt = latLonToTile(lat, lon, 13).y;
  const v = (yPt - yTop) / (yBot - yTop);
  return { x: (u - 0.5) * worldSize, z: (v - 0.5) * worldSize };
}

function sampleTerrainY(x, z, dem, minM, verticalScale) {
  const worldSize = 14;
  const u = Math.max(0, Math.min(1, (x + worldSize / 2) / worldSize));
  const v = Math.max(0, Math.min(1, (z + worldSize / 2) / worldSize));
  const gx = u * (dem.gridN - 1);
  const gz = v * (dem.gridN - 1);
  const c0 = Math.floor(gx), c1 = Math.min(dem.gridN - 1, c0 + 1);
  const r0 = Math.floor(gz), r1 = Math.min(dem.gridN - 1, r0 + 1);
  const tx = gx - c0, tz = gz - r0;

  const h00 = dem.elevMeters[r0 * dem.gridN + c0];
  const h10 = dem.elevMeters[r0 * dem.gridN + c1];
  const h01 = dem.elevMeters[r1 * dem.gridN + c0];
  const h11 = dem.elevMeters[r1 * dem.gridN + c1];
  const h = (1 - tz) * ((1 - tx) * h00 + tx * h10) + tz * ((1 - tx) * h01 + tx * h11);
  return Math.max(0.1, (h - minM) * verticalScale);
}

function windFromDegTo3DDir(dirFromDeg) {
  const blowToRad = (((dirFromDeg + 180) % 360) * Math.PI) / 180;
  return new THREE.Vector3(Math.sin(blowToRad), 0, -Math.cos(blowToRad)).normalize();
}

function latLonToTile(lat, lon, z) {
  const n = Math.pow(2, z);
  const xtile = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const ytile = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x: xtile, y: ytile };
}

function disposeDynamicGroup(group) {
  const cachedTexSet = new Set(Object.values(topoTextureCache));
  if (sharedSnowSpriteTex) cachedTexSet.add(sharedSnowSpriteTex);
  while (group.children.length > 0) {
    const obj = group.children[0];
    group.remove(obj);
    obj.traverse((node) => {
      if (node.geometry && node.geometry.dispose) node.geometry.dispose();
      if (node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => {
          if (m.map && !cachedTexSet.has(m.map) && m.map.dispose) m.map.dispose();
          if (m.dispose) m.dispose();
        });
      }
    });
  }
}

// Soft radial glow snowflake sprite for Three.js 3D volumetric snow points
let sharedSnowSpriteTex = null;
function getSnowSpriteTexture() {
  if (sharedSnowSpriteTex) return sharedSnowSpriteTex;
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(205,245,255,0.85)");
  g.addColorStop(1, "rgba(205,245,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  sharedSnowSpriteTex = new THREE.CanvasTexture(c);
  return sharedSnowSpriteTex;
}

function setCameraPreset(preset) {
  activeCamPreset = preset;
  const mobileCamSel = document.getElementById("mobile-cam-select");
  if (mobileCamSel && mobileCamSel.value !== preset) mobileCamSel.value = preset;
  ["iso", "base", "top", "side"].forEach((id) => {
    const b = document.getElementById("cam-" + id);
    if (b) b.classList.toggle("active", id === preset);
  });
  if (scene3D && scene3D.applyPreset) scene3D.applyPreset(preset);
}

function init3DEngineIfNeeded() {
  if (!atmosphereFX) {
    atmosphereFX = createAtmosphereEngine();
  }
  if (scene3D || typeof THREE === "undefined") return;
  const mount = document.getElementById("terrain-3d-mount");
  if (!mount) return;

  const width = mount.clientWidth || 960;
  const height = mount.clientHeight || 415;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0c182c, 0.018);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (_) {
    mount.innerHTML = '<div style="padding:24px;color:#94a3b8;font-family:JetBrains Mono,monospace;font-size:0.8rem;">WebGL 3D acceleration is disabled in this browser. Telemetry cards and 5-day forecasts below are active.</div>';
    return;
  }
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  mount.innerHTML = "";
  mount.appendChild(renderer.domElement);

  const hemiLight = new THREE.HemisphereLight(0x99d6ff, 0x0b1324, 1.0);
  scene.add(hemiLight);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.15);
  dirLight.position.set(12, 22, 10);
  scene.add(dirLight);
  const rimLight = new THREE.DirectionalLight(0xff2a85, 0.42);
  rimLight.position.set(-14, 10, -12);
  scene.add(rimLight);

  const gridHelper = new THREE.GridHelper(16, 16, 0x273759, 0x16223b);
  gridHelper.position.y = -0.02;
  scene.add(gridHelper);

  const terrainGroup = new THREE.Group();
  scene.add(terrainGroup);
  const weatherGroup = new THREE.Group();
  scene.add(weatherGroup);

  const orbit = {
    theta: 0.48,
    phi: 1.02,
    radius: 19.5,
    target: new THREE.Vector3(0, 1.8, 0),
    isDragging: false,
    lastX: 0,
    lastY: 0,
    currentResort: null
  };

  function updateCameraFromSpherical() {
    const sinPhi = Math.sin(orbit.phi);
    camera.position.x = orbit.target.x + orbit.radius * sinPhi * Math.sin(orbit.theta);
    camera.position.y = orbit.target.y + orbit.radius * Math.cos(orbit.phi);
    camera.position.z = orbit.target.z + orbit.radius * sinPhi * Math.cos(orbit.theta);
    camera.lookAt(orbit.target);
  }

  // Desktop 1-button orbit + Mobile 2-finger pinch/orbit + optional Mobile 1-finger Orbit Lock
  const dom = renderer.domElement;
  const activePointers = new Map();
  let lastPinchDist = null;
  let lastTwoMid = null;
  let mobileTouchOrbitLocked = false;

  window.__toggleMobileTouchOrbit = function () {
    mobileTouchOrbitLocked = !mobileTouchOrbitLocked;
    mount.classList.toggle("touch-orbit-locked", mobileTouchOrbitLocked);
    const btn = document.getElementById("toggle-mobile-orbit");
    if (btn) {
      btn.textContent = mobileTouchOrbitLocked ? "Touch: Orbit 3D" : "Touch: Scroll Page";
      btn.classList.toggle("active", mobileTouchOrbitLocked);
    }
  };

  dom.addEventListener("pointerdown", (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
    if (activePointers.size === 1 && (e.pointerType !== "touch" || mobileTouchOrbitLocked)) {
      orbit.isDragging = true;
      orbit.lastX = e.clientX;
      orbit.lastY = e.clientY;
      lastPinchDist = null;
      lastTwoMid = null;
    } else if (activePointers.size === 2) {
      orbit.isDragging = false;
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      lastTwoMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    } else {
      orbit.isDragging = false;
      lastPinchDist = null;
      lastTwoMid = null;
    }
  });

  const endPointer = (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) {
      lastPinchDist = null;
      lastTwoMid = null;
    }
    if (activePointers.size === 1) {
      const remaining = Array.from(activePointers.values())[0];
      if (remaining.type !== "touch" || mobileTouchOrbitLocked) {
        orbit.isDragging = true;
        orbit.lastX = remaining.x;
        orbit.lastY = remaining.y;
      } else {
        orbit.isDragging = false;
      }
    } else if (activePointers.size === 0) {
      orbit.isDragging = false;
    }
  };
  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);

  window.addEventListener("pointermove", (e) => {
    if (!activePointers.has(e.pointerId)) return;
    const prev = activePointers.get(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: prev.type || e.pointerType });

    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      let moved = false;
      if (lastTwoMid) {
        orbit.theta -= (mid.x - lastTwoMid.x) * 0.011;
        orbit.phi = Math.max(0.08, Math.min(1.48, orbit.phi - (mid.y - lastTwoMid.y) * 0.009));
        moved = true;
      }
      if (lastPinchDist != null && dist > 0) {
        orbit.radius = Math.max(8, Math.min(34, orbit.radius + (lastPinchDist - dist) * 0.045));
        moved = true;
      }
      lastPinchDist = dist;
      lastTwoMid = mid;
      if (moved) updateCameraFromSpherical();
      return;
    }

    if (!orbit.isDragging) return;
    const dx = e.clientX - orbit.lastX;
    const dy = e.clientY - orbit.lastY;
    orbit.lastX = e.clientX;
    orbit.lastY = e.clientY;
    orbit.theta -= dx * 0.0085;
    orbit.phi = Math.max(0.08, Math.min(1.48, orbit.phi - dy * 0.0075));
    updateCameraFromSpherical();
  });

  let directWheelZoom = false;
  window.__toggleDirectWheelZoom = function () {
    directWheelZoom = !directWheelZoom;
    const btn = document.getElementById("toggle-wheel-zoom");
    if (btn) {
      btn.textContent = directWheelZoom ? "Wheel: 3D Zoom" : "Wheel: Page Scroll";
      btn.classList.toggle("active", directWheelZoom);
    }
  };

  dom.addEventListener("wheel", (e) => {
    if (!directWheelZoom && !e.shiftKey && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    orbit.radius = Math.max(8, Math.min(34, orbit.radius + e.deltaY * 0.015));
    updateCameraFromSpherical();
  }, { passive: false });

  function applyPreset(preset) {
    const resort = orbit.currentResort;
    if (preset === "top") {
      orbit.theta = 0.0001;
      orbit.phi = 0.06;
      orbit.radius = 20.5;
      orbit.target.set(0, 1.2, 0);
    } else if (preset === "side") {
      orbit.theta = Math.PI / 2;
      orbit.phi = 1.36;
      orbit.radius = 19.0;
      orbit.target.set(0, 2.0, 0);
    } else if (preset === "base" && resort) {
      const dem = demCache[resort.id];
      if (dem) {
        const baseXZ = latLonToSceneXZ(resort.baseCoords.lat, resort.baseCoords.lon, dem);
        const sumXZ = latLonToSceneXZ(resort.summitCoords.lat, resort.summitCoords.lon, dem);
        const minM = Math.min(...dem.elevMeters);
        const maxM = Math.max(...dem.elevMeters);
        const verticalScale = 4.6 / Math.max(150, maxM - minM);
        const baseY = sampleTerrainY(baseXZ.x, baseXZ.z, dem, minM, verticalScale);
        const sumY = sampleTerrainY(sumXZ.x, sumXZ.z, dem, minM, verticalScale);

        orbit.target.set(
          baseXZ.x * 0.45 + sumXZ.x * 0.55,
          baseY * 0.45 + sumY * 0.55 + 0.15,
          baseXZ.z * 0.45 + sumXZ.z * 0.55
        );
        orbit.theta = Math.atan2(baseXZ.x - orbit.target.x, baseXZ.z - orbit.target.z) + 0.24;
        orbit.phi = 1.04;
        orbit.radius = window.innerWidth <= 520 ? 18.2 : 15.6;
      } else {
        const uphillRad = (resort.viewerUphillDeg * Math.PI) / 180;
        orbit.theta = uphillRad + Math.PI;
        orbit.phi = 1.22;
        orbit.radius = window.innerWidth <= 520 ? 17.0 : 14.5;
        orbit.target.set(0, 2.1, 0);
      }
    } else {
      orbit.theta = 0.55;
      orbit.phi = 0.98;
      orbit.radius = 19.2;
      orbit.target.set(0, 1.9, 0);
    }
    updateCameraFromSpherical();
  }

  function syncSize() {
    const w = mount.clientWidth;
    const h = mount.clientHeight;
    if (w && h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    if (atmosphereFX) atmosphereFX.syncSize();
  }
  window.addEventListener("resize", syncSize);
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(syncSize).observe(mount);
  }
  requestAnimationFrame(syncSize);

  const animatedItems = [];
  const projectedLabels = [];
  let lastTime = performance.now();

  function updateProjectedLabels() {
    const w = mount.clientWidth || 960;
    const h = mount.clientHeight || 415;
    const tempV = new THREE.Vector3();
    const isMobile = window.innerWidth <= 820;
    const placedBoxes = isMobile
      ? []
      : [
          { x1: 8, y1: 8, x2: 290, y2: 112 },
          { x1: w - 196, y1: 8, x2: w - 8, y2: 196 },
          { x1: 8, y1: h - 115, x2: 290, y2: h - 8 }
        ];

    const sorted = [...projectedLabels].sort((a, b) => (a.priority || 10) - (b.priority || 10));
    for (let i = 0; i < sorted.length; i++) {
      const item = sorted[i];
      if (item.isLift && !showLiftNames) {
        item.el.style.opacity = "0";
        continue;
      }
      tempV.copy(item.worldPos).project(camera);
      if (tempV.z > 1 || tempV.x < -0.96 || tempV.x > 0.96 || tempV.y < -0.94 || tempV.y > 0.94) {
        item.el.style.opacity = "0";
        continue;
      }
      const estW = item.textLen * 6.2 + 12;
      const estH = 18;
      const rawSx = (tempV.x * 0.5 + 0.5) * w;
      const rawSy = (-tempV.y * 0.5 + 0.5) * h;
      const sx = Math.max(estW / 2 + 6, Math.min(w - estW / 2 - 6, rawSx));
      const sy = Math.max(22, Math.min(h - 14, rawSy));
      const box = { x1: sx - estW / 2 - 4, y1: sy - estH - 2, x2: sx + estW / 2 + 4, y2: sy + 4 };

      let overlaps = false;
      for (let b = 0; b < placedBoxes.length; b++) {
        const o = placedBoxes[b];
        if (box.x1 < o.x2 && box.x2 > o.x1 && box.y1 < o.y2 && box.y2 > o.y1) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) {
        item.el.style.opacity = "0";
      } else {
        placedBoxes.push(box);
        item.el.style.left = sx.toFixed(1) + "px";
        item.el.style.top = sy.toFixed(1) + "px";
        item.el.style.opacity = "0.94";
      }
    }
  }

  const lightingTargets = {
    fogColor: new THREE.Color(0x0c182c),
    fogDensity: 0.018,
    dirIntensity: 1.15,
    hemiIntensity: 1.0
  };
  const upVec = new THREE.Vector3(0, 1, 0);

  function animate(now) {
    requestAnimationFrame(animate);
    if (document.hidden) {
      lastTime = now;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Advance continuous 60fps 3D weather playback timeline (if playing)
    if (typeof stepMapPlayback === "function") {
      stepMapPlayback(dt);
    }

    if (atmosphereFX && activeView !== "pick" && activeView !== "sources" && activeView !== "share") {
      atmosphereFX.step(dt);
    }

    // Smoothly ease Three.js fog & sunlight/night lighting every frame
    const lightLerp = Math.min(1, dt * 3.8);
    if (scene.fog) {
      scene.fog.color.lerp(lightingTargets.fogColor, lightLerp);
      scene.fog.density += (lightingTargets.fogDensity - scene.fog.density) * lightLerp;
    }
    dirLight.intensity += (lightingTargets.dirIntensity - dirLight.intensity) * lightLerp;
    hemiLight.intensity += (lightingTargets.hemiIntensity - hemiLight.intensity) * lightLerp;

    const itemLerp = Math.min(1, dt * 4.2);
    for (let i = 0; i < animatedItems.length; i++) {
      const item = animatedItems[i];
      if (item.type === "streamer") {
        if (item.targetSpeedFactor != null) {
          item.speedFactor += (item.targetSpeedFactor - item.speedFactor) * itemLerp;
        }
        if (item.targetColor) {
          if (item.lineMat) item.lineMat.color.lerp(item.targetColor, itemLerp);
          if (item.dartMat) item.dartMat.color.lerp(item.targetColor, itemLerp);
        }
        item.progress = (item.progress + dt * item.speedFactor) % 1;
        const pos = item.curve.getPointAt(item.progress);
        const tangent = item.curve.getTangentAt(item.progress).normalize();
        item.mesh.position.copy(pos);
        item.mesh.quaternion.setFromUnitVectors(upVec, tangent);
      } else if (item.type === "fogDrift") {
        if (item.material && item.targetOpacity != null) {
          item.material.opacity += (item.targetOpacity - item.material.opacity) * Math.min(1, dt * 2.4);
          if (item.targetColor) item.material.color.lerp(item.targetColor, itemLerp);
          item.mesh.visible = item.material.opacity > 0.006;
        }
        if (item.mesh.visible) {
          item.phase += dt * 0.42;
          item.mesh.position.x = item.originX + Math.sin(item.phase) * 0.45;
          item.mesh.position.z = item.originZ + Math.cos(item.phase * 0.7) * 0.35;
        }
      } else if (item.type === "precipCloud") {
        if (item.material && item.targetOpacity != null) {
          item.material.opacity += (item.targetOpacity - item.material.opacity) * Math.min(1, dt * 2.6);
          if (item.mesh) item.mesh.visible = item.material.opacity > 0.008;
        }
        if (item.targetFallSpeed != null) item.fallSpeed += (item.targetFallSpeed - item.fallSpeed) * itemLerp;
        if (item.targetDriftX != null) item.driftX += (item.targetDriftX - item.driftX) * itemLerp;
        if (item.targetDriftZ != null) item.driftZ += (item.targetDriftZ - item.driftZ) * itemLerp;
        if (item.targetSway != null) item.sway += (item.targetSway - item.sway) * itemLerp;

        if (item.mesh && !item.mesh.visible) continue;
        const posArr = item.geometry.attributes.position.array;
        const count = item.count;
        for (let k = 0; k < count; k++) {
          const i3 = k * 3;
          posArr[i3]     += (item.driftX + Math.sin(now * 0.0015 + k) * item.sway) * dt;
          posArr[i3 + 1] -= item.fallSpeed * dt;
          posArr[i3 + 2] += item.driftZ * dt;

          if (posArr[i3 + 1] < 0.1) {
            posArr[i3 + 1] = 8.5 + (k % 20) * 0.15;
            posArr[i3] = (Math.random() - 0.5) * 18;
            posArr[i3 + 2] = (Math.random() - 0.5) * 18;
          }
          if (posArr[i3] > 9.5) posArr[i3] = -9.5;
          if (posArr[i3] < -9.5) posArr[i3] = 9.5;
          if (posArr[i3 + 2] > 9.5) posArr[i3 + 2] = -9.5;
          if (posArr[i3 + 2] < -9.5) posArr[i3 + 2] = 9.5;
        }
        item.geometry.attributes.position.needsUpdate = true;
      }
    }

    updateProjectedLabels();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  scene3D = {
    scene,
    camera,
    renderer,
    hemiLight,
    dirLight,
    lightingTargets,
    terrainGroup,
    weatherGroup,
    weatherRig: null,
    animatedItems,
    projectedLabels,
    orbit,
    applyPreset,
    updateCameraFromSpherical,
    syncSize
  };
}

// Load a single topo tile with 8s timeout + 1 retry (alternating OpenTopoMap subdomain on retry)
function loadTileImageWithRetry(urlBuilder, timeoutMs = 8000) {
  function tryOnce(attempt) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      let settled = false;
      const done = (val) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      };
      const timer = setTimeout(() => done(null), timeoutMs);
      img.onload = () => done(img);
      img.onerror = () => done(null);
      img.src = urlBuilder(attempt);
    });
  }

  return tryOnce(0).then((img) => {
    if (img) return img;
    return new Promise((r) => setTimeout(r, 350 + Math.random() * 250)).then(() => tryOnce(1));
  });
}

// Stitch a complete zoom-13 topo grid for a given provider ("opentopomap" or "usgs")
async function fetchCompleteTopoCanvas(demGrid, provider) {
  const z = 13;
  const minLat = demGrid.centerLat - demGrid.spanLat / 2;
  const maxLat = demGrid.centerLat + demGrid.spanLat / 2;
  const minLon = demGrid.centerLon - demGrid.spanLon / 2;
  const maxLon = demGrid.centerLon + demGrid.spanLon / 2;

  const nw = latLonToTile(maxLat, minLon, z);
  const se = latLonToTile(minLat, maxLon, z);

  const txMin = Math.floor(nw.x);
  const txMax = Math.floor(se.x);
  const tyMin = Math.floor(nw.y);
  const tyMax = Math.floor(se.y);

  const tileSize = 256;
  const colsT = txMax - txMin + 1;
  const rowsT = tyMax - tyMin + 1;

  const stitchCanvas = document.createElement("canvas");
  stitchCanvas.width = colsT * tileSize;
  stitchCanvas.height = rowsT * tileSize;
  const sCtx = stitchCanvas.getContext("2d");

  const tileJobs = [];
  for (let ty = tyMin; ty <= tyMax; ty++) {
    for (let tx = txMin; tx <= txMax; tx++) {
      tileJobs.push({ tx, ty });
    }
  }

  // Pace requests 3 at a time so OpenTopoMap doesn't throttle bursts on Waterville / Bretton Woods!
  let loadedCount = 0;
  for (let i = 0; i < tileJobs.length; i += 3) {
    const batch = tileJobs.slice(i, i + 3);
    const imgs = await Promise.all(batch.map(({ tx, ty }) => {
      const urlBuilder = (attempt) => {
        if (provider === "usgs") {
          return `https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/${z}/${ty}/${tx}`;
        }
        const sub = ["a", "b", "c"][(tx + ty + attempt) % 3];
        return `https://${sub}.tile.opentopomap.org/${z}/${tx}/${ty}.png`;
      };
      return loadTileImageWithRetry(urlBuilder, 8000);
    }));

    imgs.forEach((img, idx) => {
      if (img) {
        const { tx, ty } = batch[idx];
        sCtx.drawImage(img, (tx - txMin) * tileSize, (ty - tyMin) * tileSize, tileSize, tileSize);
        loadedCount++;
      }
    });
  }

  // Require ALL tiles to load cleanly — never return a half-blank tile stitch!
  if (loadedCount !== tileJobs.length) {
    return null;
  }

  const cropCanvas = document.createElement("canvas");
  cropCanvas.width = 1024;
  cropCanvas.height = 1024;
  const cCtx = cropCanvas.getContext("2d");

  const u0 = (nw.x - txMin) / colsT;
  const v0 = (nw.y - tyMin) / rowsT;
  const u1 = (se.x - txMin) / colsT;
  const v1 = (se.y - tyMin) / rowsT;

  const sx = u0 * stitchCanvas.width;
  const sy = v0 * stitchCanvas.height;
  const sw = Math.max(16, (u1 - u0) * stitchCanvas.width);
  const sh = Math.max(16, (v1 - v0) * stitchCanvas.height);

  try {
    cCtx.drawImage(stitchCanvas, sx, sy, sw, sh, 0, 0, cropCanvas.width, cropCanvas.height);
    const dataUrl = cropCanvas.toDataURL("image/jpeg", 0.88);
    return { canvas: cropCanvas, dataUrl };
  } catch (_) {
    return null;
  }
}

function buildSyntheticReliefCanvas(demGrid) {
  const gN = demGrid.gridN;
  const eMin = Math.min(...demGrid.elevMeters);
  const eMax = Math.max(...demGrid.elevMeters);
  const eSpan = Math.max(100, eMax - eMin);

  const resPx = 256;
  const off = document.createElement("canvas");
  off.width = resPx;
  off.height = resPx;
  const oCtx = off.getContext("2d");
  const imgData = oCtx.createImageData(resPx, resPx);
  const pxData = imgData.data;

  const hAt = (rr, cc) => demGrid.elevMeters[
    Math.max(0, Math.min(gN - 1, rr)) * gN + Math.max(0, Math.min(gN - 1, cc))
  ];

  for (let py = 0; py < resPx; py++) {
    const gy = (py / (resPx - 1)) * (gN - 1);
    const r0 = Math.floor(gy), r1 = Math.min(gN - 1, r0 + 1);
    const ty = gy - r0;
    for (let px = 0; px < resPx; px++) {
      const gx = (px / (resPx - 1)) * (gN - 1);
      const c0 = Math.floor(gx), c1 = Math.min(gN - 1, c0 + 1);
      const tx = gx - c0;
      const h = (1 - ty) * ((1 - tx) * hAt(r0, c0) + tx * hAt(r0, c1))
              + ty * ((1 - tx) * hAt(r1, c0) + tx * hAt(r1, c1));
      const t = Math.max(0, Math.min(1, (h - eMin) / eSpan));
      const dzdx = (hAt(r0, c1) - hAt(r0, c0)) / Math.max(1, eSpan * 0.25);
      const dzdy = (hAt(r1, c0) - hAt(r0, c0)) / Math.max(1, eSpan * 0.25);
      const shade = Math.max(0.72, Math.min(1.22, 1.0 - 0.18 * dzdx - 0.18 * dzdy));

      const idx = (py * resPx + px) * 4;
      pxData[idx]     = Math.max(0, Math.min(255, Math.round((44 + t * 142) * shade)));
      pxData[idx + 1] = Math.max(0, Math.min(255, Math.round((84 + t * 112) * shade)));
      pxData[idx + 2] = Math.max(0, Math.min(255, Math.round((72 + t * 108) * shade)));
      pxData[idx + 3] = 255;
    }
  }
  oCtx.putImageData(imgData, 0, 0);

  const cropCanvas = document.createElement("canvas");
  cropCanvas.width = 1024;
  cropCanvas.height = 1024;
  const cCtx = cropCanvas.getContext("2d");
  cCtx.imageSmoothingEnabled = true;
  cCtx.drawImage(off, 0, 0, cropCanvas.width, cropCanvas.height);

  cCtx.strokeStyle = "rgba(255, 255, 255, 0.24)";
  cCtx.lineWidth = 1.2;
  const contourStepM = 35;
  const startElev = Math.ceil(eMin / contourStepM) * contourStepM;
  for (let elM = startElev; elM <= eMax; elM += contourStepM) {
    cCtx.beginPath();
    let segments = 0;
    for (let r = 0; r < gN; r++) {
      for (let c = 0; c < gN - 1; c++) {
        const h1 = demGrid.elevMeters[r * gN + c];
        const h2 = demGrid.elevMeters[r * gN + c + 1];
        if ((h1 <= elM && h2 >= elM) || (h2 <= elM && h1 >= elM)) {
          const frac = Math.abs(h2 - h1) < 1e-6 ? 0.5 : (elM - h1) / (h2 - h1);
          const px = ((c + frac) / (gN - 1)) * cropCanvas.width;
          const py = (r / (gN - 1)) * cropCanvas.height;
          if (segments % 2 === 0) cCtx.moveTo(px, py);
          else cCtx.lineTo(px, py);
          segments++;
        }
      }
    }
    cCtx.stroke();
  }
  return cropCanvas;
}

function dataUrlToTexture(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

// Bulletproof topo texture loader: memory cache -> IndexedDB -> primary provider -> automatic USGS/OTM fallback -> synthetic relief (uncached)
async function buildTopoMapTexture(resortObj, demGrid, primaryLayer) {
  const primaryKey = `${resortObj.id}_${primaryLayer}_v2`;
  if (topoTextureCache[primaryKey]) {
    return { tex: topoTextureCache[primaryKey], sourceLabel: primaryLayer === "usgs" ? "USGS TOPO" : "OPENTOPOMAP" };
  }

  // 1. Check persistent IndexedDB cache first
  const cachedDataUrl = await getCachedTopoDataUrl(primaryKey);
  if (cachedDataUrl) {
    const tex = await dataUrlToTexture(cachedDataUrl);
    if (tex) {
      topoTextureCache[primaryKey] = tex;
      return { tex, sourceLabel: primaryLayer === "usgs" ? "USGS TOPO" : "OPENTOPOMAP" };
    }
  }

  // 2. Try primary live tile server (all tiles required!)
  const primaryRes = await fetchCompleteTopoCanvas(demGrid, primaryLayer);
  if (primaryRes) {
    const tex = new THREE.CanvasTexture(primaryRes.canvas);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    topoTextureCache[primaryKey] = tex;
    putCachedTopoDataUrl(primaryKey, primaryRes.dataUrl);
    return { tex, sourceLabel: primaryLayer === "usgs" ? "USGS TOPO" : "OPENTOPOMAP" };
  }

  // 3. Automatic fallback to secondary live topo provider (never caches under primary key!)
  const fallbackLayer = primaryLayer === "opentopomap" ? "usgs" : "opentopomap";
  const fallbackKey = `${resortObj.id}_${fallbackLayer}_v2`;
  if (topoTextureCache[fallbackKey]) {
    return { tex: topoTextureCache[fallbackKey], sourceLabel: fallbackLayer === "usgs" ? "USGS TOPO (FALLBACK)" : "OPENTOPOMAP (FALLBACK)" };
  }

  const fallbackRes = await fetchCompleteTopoCanvas(demGrid, fallbackLayer);
  if (fallbackRes) {
    const tex = new THREE.CanvasTexture(fallbackRes.canvas);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    topoTextureCache[fallbackKey] = tex;
    putCachedTopoDataUrl(fallbackKey, fallbackRes.dataUrl);
    return { tex, sourceLabel: fallbackLayer === "usgs" ? "USGS TOPO (FALLBACK)" : "OPENTOPOMAP (FALLBACK)" };
  }

  // 4. Offline synthetic contour relief (NEVER cached in topoTextureCache so next switch retries live!)
  const reliefCanvas = buildSyntheticReliefCanvas(demGrid);
  const tex = new THREE.CanvasTexture(reliefCanvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return { tex, sourceLabel: "RELIEF CONTOUR (OFFLINE)" };
}

// Active 3D mountain stage geometry context (kept static during weather timeline playback!)
let activeStageContext = null;

// Self-contained Smooth 3D Map Weather Playback state (independent of top 8a-4p hourly strip)
const mapPlayback = {
  active: false,
  playing: false,
  dayOffset: 0,      // 0 = Today, 1 = Tomorrow
  windowMode: "ski", // "ski" (8a-4p) | "24h" (12a-11p)
  pos: 0,            // Continuous floating-point index (0 .. frames.length - 1)
  frames: [],
  endHoldSec: 0,
  lastApplySec: 0,
  lastStampKey: ""
};

// Persistent HUD DOM & smooth unwrapped compass needle state
const hud3DState = {
  resortId: null,
  sumCompassAngle: null,
  baseCompassAngle: null,
  lastSumIconKey: "",
  lastBaseIconKey: ""
};

function lerpVal(a, b, t) {
  if (a == null) return b;
  if (b == null) return a;
  return a + (b - a) * t;
}

function lerpAngleDeg(a, b, t) {
  if (a == null) return b ?? 270;
  if (b == null) return a;
  let diff = ((b - a + 540) % 360) - 180;
  return (a + diff * t + 360) % 360;
}

function advanceUnwrappedAngle(prevAngle, targetDeg) {
  if (prevAngle == null) return targetDeg;
  const curMod = ((prevAngle % 360) + 360) % 360;
  const diff = ((targetDeg - curMod + 540) % 360) - 180;
  return prevAngle + diff;
}

function computeNightFactor(hourFloat) {
  if (hourFloat < 5.2 || hourFloat >= 19.8) return 1;
  if (hourFloat < 7.2) return 1 - (hourFloat - 5.2) / 2.0; // smooth dawn fade
  if (hourFloat > 17.6) return (hourFloat - 17.6) / 2.2;   // smooth dusk fade
  return 0;
}

function formatPlaybackTimeFloat(hourFloat) {
  const totalHalfHrs = Math.round(hourFloat * 2);
  const clamped = Math.max(0, Math.min(47, totalHalfHrs));
  const hr = Math.floor(clamped / 2);
  const mins = (clamped % 2) === 1 ? "30" : "00";
  if (hr === 0) return `12:${mins} AM`;
  if (hr < 12) return `${hr}:${mins} AM`;
  if (hr === 12) return `12:${mins} PM`;
  return `${hr - 12}:${mins} PM`;
}

function buildMapPlaybackFrames(dataPack, dayOffset, windowMode) {
  if (!dataPack || !dataPack.elevData) return [];
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + (dayOffset === 1 ? 1 : 0));
  let dateStr = getLocalDateStr(targetDate);
  const dayTag = dayOffset === 1 ? "TOMORROW" : "TODAY";
  const dayShort = dayOffset === 1 ? "Tmrw" : "Today";

  const sumPack = dataPack.elevData.summit;
  const basePack = dataPack.elevData.base;
  let sumH = (sumPack.rrfs && sumPack.rrfs.hourly && sumPack.rrfs.hourly.time && sumPack.rrfs.hourly.time.some((t) => t && t.startsWith(dateStr)))
    ? sumPack.rrfs.hourly : sumPack.gfs.hourly;
  let baseH = (basePack.rrfs && basePack.rrfs.hourly && basePack.rrfs.hourly.time && basePack.rrfs.hourly.time.some((t) => t && t.startsWith(dateStr)))
    ? basePack.rrfs.hourly : basePack.gfs.hourly;
  const gfsSumH = sumPack.gfs.hourly;
  const gfsBaseH = basePack.gfs.hourly;

  // Fallback if cached/snapshot feed doesn't contain local system date (e.g. stale cache or timezone edge)
  const hasDateInFeed = (sumH && sumH.time && sumH.time.some((t) => t && t.startsWith(dateStr)))
    || (gfsSumH && gfsSumH.time && gfsSumH.time.some((t) => t && t.startsWith(dateStr)));
  if (!hasDateInFeed && gfsSumH && Array.isArray(gfsSumH.time) && gfsSumH.time.length) {
    const uniqueDates = [];
    for (let i = 0; i < gfsSumH.time.length; i++) {
      const d = gfsSumH.time[i] ? gfsSumH.time[i].slice(0, 10) : "";
      if (d && uniqueDates[uniqueDates.length - 1] !== d) uniqueDates.push(d);
    }
    const fallbackIdx = Math.min(uniqueDates.length - 1, Math.max(0, uniqueDates.length >= 4 ? 2 + (dayOffset === 1 ? 1 : 0) : (dayOffset === 1 ? 1 : 0)));
    if (uniqueDates[fallbackIdx]) {
      dateStr = uniqueDates[fallbackIdx];
      sumH = (sumPack.rrfs && sumPack.rrfs.hourly && sumPack.rrfs.hourly.time && sumPack.rrfs.hourly.time.some((t) => t && t.startsWith(dateStr)))
        ? sumPack.rrfs.hourly : sumPack.gfs.hourly;
      baseH = (basePack.rrfs && basePack.rrfs.hourly && basePack.rrfs.hourly.time && basePack.rrfs.hourly.time.some((t) => t && t.startsWith(dateStr)))
        ? basePack.rrfs.hourly : basePack.gfs.hourly;
    }
  }

  const startHr = windowMode === "24h" ? 0 : 8;
  const endHr = windowMode === "24h" ? 23 : 16;

  const extractSnap = (primaryH, fallbackH, hrKey, fallbackTempOffset = 0, otherSnap = null) => {
    const pIdx = primaryH && primaryH.time ? primaryH.time.findIndex((t) => t && t.startsWith(hrKey)) : -1;
    const fIdx = fallbackH && fallbackH.time ? fallbackH.time.findIndex((t) => t && t.startsWith(hrKey)) : -1;
    const pickVal = (field, defVal) => {
      if (pIdx >= 0 && primaryH[field] && primaryH[field][pIdx] != null) return primaryH[field][pIdx];
      if (fIdx >= 0 && fallbackH[field] && fallbackH[field][fIdx] != null) return fallbackH[field][fIdx];
      return defVal;
    };
    if (pIdx < 0 && fIdx < 0) {
      if (!otherSnap) return null;
      return {
        ...otherSnap,
        temperature_2m: otherSnap.temperature_2m + fallbackTempOffset
      };
    }
    return {
      temperature_2m: pickVal("temperature_2m", otherSnap ? otherSnap.temperature_2m + fallbackTempOffset : 28),
      wind_speed_10m: pickVal("wind_speed_10m", 10),
      wind_gusts_10m: pickVal("wind_gusts_10m", pickVal("wind_speed_10m", 10) + 6),
      wind_direction_10m: pickVal("wind_direction_10m", 270),
      weather_code: pickVal("weather_code", null),
      snowfall: pickVal("snowfall", 0),
      rain: pickVal("rain", 0),
      precipitation: pickVal("precipitation", 0),
      showers: 0,
      cloud_cover: pickVal("cloud_cover", null)
    };
  };

  const frames = [];
  for (let hr = startHr; hr <= endHr; hr++) {
    const hrKey = `${dateStr}T${String(hr).padStart(2, "0")}:`;
    const sumCur = extractSnap(sumH, gfsSumH, hrKey, 0, null);
    if (!sumCur) continue;
    const baseCur = extractSnap(baseH, gfsBaseH, hrKey, 8, sumCur);
    frames.push({
      hour: hr,
      shortTime: formatPlaybackTimeFloat(hr),
      dayTag,
      dayShort,
      isNight: hr < 6 || hr >= 19,
      sumCur,
      baseCur
    });
  }
  return frames;
}

function getInterpolatedPlaybackSample(pos) {
  if (!mapPlayback.frames.length) return null;
  const maxIdx = mapPlayback.frames.length - 1;
  const clamped = Math.max(0, Math.min(maxIdx, pos));
  const i0 = Math.floor(clamped);
  const i1 = Math.min(maxIdx, i0 + 1);
  const t = clamped - i0;
  const f0 = mapPlayback.frames[i0];
  const f1 = mapPlayback.frames[i1];
  const nearest = t < 0.5 ? f0 : f1;
  const hourFloat = lerpVal(f0.hour, f1.hour, t);
  const nightFactor = computeNightFactor(hourFloat);

  const blendCur = (a, b, nearCur) => ({
    temperature_2m: lerpVal(a.temperature_2m, b.temperature_2m, t),
    wind_speed_10m: lerpVal(a.wind_speed_10m, b.wind_speed_10m, t),
    wind_gusts_10m: lerpVal(a.wind_gusts_10m, b.wind_gusts_10m, t),
    wind_direction_10m: lerpAngleDeg(a.wind_direction_10m, b.wind_direction_10m, t),
    weather_code: nearCur.weather_code,
    snowfall: lerpVal(a.snowfall, b.snowfall, t),
    rain: lerpVal(a.rain, b.rain, t),
    precipitation: lerpVal(a.precipitation, b.precipitation, t),
    showers: 0,
    cloud_cover: lerpVal(a.cloud_cover, b.cloud_cover, t)
  });

  return {
    hourFloat,
    shortTime: formatPlaybackTimeFloat(hourFloat),
    dayTag: f0.dayTag,
    dayShort: f0.dayShort,
    nightFactor,
    isNight: nightFactor >= 0.55,
    sumCur: blendCur(f0.sumCur, f1.sumCur, nearest.sumCur),
    baseCur: blendCur(f0.baseCur, f1.baseCur, nearest.baseCur)
  };
}

function stopMapPlaybackTimer() {
  mapPlayback.playing = false;
  mapPlayback.endHoldSec = 0;
}

function syncPlaybackControlsUI(sampleOverride = null, uiOpts = {}) {
  const playBtn = document.getElementById("playback-play-btn");
  const d0 = document.getElementById("pb-day-0");
  const d1 = document.getElementById("pb-day-1");
  const wSki = document.getElementById("pb-win-ski");
  const w24 = document.getElementById("pb-win-24h");
  const startLbl = document.getElementById("pb-start-lbl");
  const endLbl = document.getElementById("pb-end-lbl");
  const slider = document.getElementById("playback-slider");
  const readout = document.getElementById("pb-time-readout");
  const liveBtn = document.getElementById("pb-live-btn");
  const pill = document.getElementById("playback-status-pill");
  const dot = document.getElementById("playback-dot");
  const pillText = document.getElementById("playback-status-text");

  if (d0) d0.classList.toggle("active", mapPlayback.dayOffset === 0);
  if (d1) d1.classList.toggle("active", mapPlayback.dayOffset === 1);
  if (wSki) wSki.classList.toggle("active", mapPlayback.windowMode === "ski");
  if (w24) w24.classList.toggle("active", mapPlayback.windowMode === "24h");
  if (startLbl) startLbl.textContent = mapPlayback.windowMode === "24h" ? "12a" : "8a";
  if (endLbl) endLbl.textContent = mapPlayback.windowMode === "24h" ? "11p" : "4p";

  const maxIdx = Math.max(0, mapPlayback.frames.length - 1);
  if (slider) {
    slider.min = "0";
    slider.max = String(maxIdx);
    slider.step = "0.05";
    if (!uiOpts.skipSliderSync) {
      slider.value = String(Math.min(mapPlayback.pos, maxIdx).toFixed(2));
    }
    slider.disabled = mapPlayback.frames.length === 0;
  }

  if (playBtn) {
    if (mapPlayback.playing) {
      playBtn.innerHTML = "&#10074;&#10074; Pause";
    } else if (mapPlayback.active) {
      playBtn.innerHTML = "&#9654; Resume";
    } else {
      playBtn.innerHTML = "&#9654; Play Forecast";
    }
    playBtn.classList.toggle("is-playing", mapPlayback.playing);
    playBtn.classList.toggle("is-paused", mapPlayback.active && !mapPlayback.playing);
  }

  // Always-visible, unmistakable "Current Conditions" button right beside Play Forecast
  if (liveBtn) {
    liveBtn.classList.toggle("is-active", !mapPlayback.active);
    liveBtn.classList.toggle("is-return", mapPlayback.active);
    liveBtn.setAttribute("aria-pressed", String(!mapPlayback.active));
  }

  const sample = mapPlayback.active ? (sampleOverride || getInterpolatedPlaybackSample(mapPlayback.pos)) : null;
  if (readout) {
    if (sample) {
      readout.textContent = `${sample.dayShort} ${sample.shortTime}`;
      readout.classList.remove("is-live");
    } else {
      readout.innerHTML = "&#9679; LIVE NOW";
      readout.classList.add("is-live");
    }
  }

  if (pill) {
    pill.classList.toggle("hidden", !sample);
    if (sample && pillText) {
      const prefix = mapPlayback.playing ? "PLAYING" : "FORECAST";
      const nightTag = sample.isNight ? " • NIGHT" : "";
      pillText.textContent = `${prefix} • ${sample.dayTag} ${sample.shortTime}${nightTag}`;
    }
  }
  if (dot) dot.classList.toggle("is-playing", mapPlayback.playing);
}

function ensureHudOverlayDOM(resort) {
  const hud = document.getElementById("hud-3d-overlay");
  if (!hud) return;
  if (hud3DState.resortId === resort.id && document.getElementById("hud-compass-sum-g")) return;

  hud3DState.resortId = resort.id;
  hud3DState.sumCompassAngle = null;
  hud3DState.baseCompassAngle = null;
  hud3DState.lastSumIconKey = "";
  hud3DState.lastBaseIconKey = "";

  hud.innerHTML = `
    <div class="hud-top-row">
      <div class="hud-3d-card" id="hud-sum-card">
        <div class="hud-3d-header" id="hud-sum-header"></div>
        <div class="hud-3d-main">
          <span class="hud-3d-temp" id="hud-sum-temp"></span>
          <div>
            <div class="hud-3d-wind" id="hud-sum-wind"></div>
            <div class="hud-3d-sub" id="hud-sum-sub"></div>
          </div>
          <svg width="34" height="34" viewBox="-18 -18 36 36" style="overflow:visible;" id="hud-sum-icon"></svg>
        </div>
        <div class="hud-3d-sky" id="hud-sum-sky"></div>
      </div>

      <div class="wind-compass-widget" id="hud-compass-widget">
        <div class="wind-compass-title">
          <span>WIND COMPASS</span>
          <span id="hud-compass-dir"></span>
        </div>
        <div class="wind-compass-dial-wrap">
          <svg width="96" height="96" viewBox="-48 -48 96 96">
            <circle cx="0" cy="0" r="41" fill="#070d19" stroke="#273759" stroke-width="1.5" />
            <circle cx="0" cy="0" r="28" fill="none" stroke="#1b2944" stroke-width="1" stroke-dasharray="2 3" />
            <text x="0" y="-31" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700">N</text>
            <text x="0" y="37" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="8">S</text>
            <text x="-34" y="3" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="8">W</text>
            <text x="34" y="3" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono, monospace" font-size="8">E</text>
            <g class="compass-needle-group" id="hud-compass-base-g">
              <line id="hud-compass-base-line" x1="0" y1="16" x2="0" y2="-22" stroke="#00e5ff" stroke-width="1.6" stroke-dasharray="2 2" opacity="0.7" />
              <polygon id="hud-compass-base-poly" points="0,-26 -4.5,-17 4.5,-17" fill="#00e5ff" opacity="0.75" />
            </g>
            <g class="compass-needle-group" id="hud-compass-sum-g">
              <line id="hud-compass-sum-line" x1="0" y1="18" x2="0" y2="-23" stroke="#00e5ff" stroke-width="3.2" stroke-linecap="round" />
              <polygon id="hud-compass-sum-poly" points="0,-31 -7,-16 0,-20 7,-16" fill="#00e5ff" />
            </g>
            <circle cx="0" cy="0" r="3" fill="#ffffff" />
          </svg>
        </div>
        <div class="wind-compass-readout" id="hud-compass-readout"></div>
      </div>
    </div>

    <div class="hud-bottom-row">
      <div class="hud-3d-card" id="hud-base-card">
        <div class="hud-3d-header" id="hud-base-header"></div>
        <div class="hud-3d-main">
          <span class="hud-3d-temp" id="hud-base-temp"></span>
          <div>
            <div class="hud-3d-wind" id="hud-base-wind"></div>
            <div class="hud-3d-sub" id="hud-base-sub"></div>
          </div>
          <svg width="34" height="34" viewBox="-18 -18 36 36" style="overflow:visible;" id="hud-base-icon"></svg>
        </div>
        <div class="hud-3d-sky" id="hud-base-sky"></div>
      </div>
    </div>
  `;
}

function buildStreamlineCurve(st, dirVec, dem, minM, verticalScale) {
  const pts = [];
  for (let s = 0; s <= 10; s++) {
    const t = (s / 10) - 0.5;
    const px = st.dx + dirVec.x * t * 3.8;
    const pz = st.dz + dirVec.z * t * 3.8;
    const py = sampleTerrainY(px, pz, dem, minM, verticalScale) + st.alt + 0.18;
    pts.push(new THREE.Vector3(px, py, pz));
  }
  return new THREE.CatmullRomCurve3(pts);
}

function createPersistentWeatherRig(resort, dem, minM, verticalScale, sumDirFrom, baseDirFrom, sumWind, baseWind, sumStyle, baseStyle) {
  disposeDynamicGroup(scene3D.weatherGroup);
  scene3D.animatedItems.length = 0;

  function makeStationRing(coords, styleObj) {
    const xz = latLonToSceneXZ(coords.lat, coords.lon, dem);
    const groundY = sampleTerrainY(xz.x, xz.z, dem, minM, verticalScale);
    const ringGeom = new THREE.RingGeometry(0.24, 0.38, 24);
    ringGeom.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(styleObj.color),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.position.set(xz.x, groundY + 0.05, xz.z);
    scene3D.weatherGroup.add(ring);
    return { mesh: ring, mat: ringMat, xz, groundY };
  }

  const sumRing = makeStationRing(resort.summitCoords, sumStyle);
  const baseRing = makeStationRing(resort.baseCoords, baseStyle);
  const sumDirVec = windFromDegTo3DDir(sumDirFrom);
  const baseDirVec = windFromDegTo3DDir(baseDirFrom);

  // 30 persistent wind streamlines + animated darts (dart progress NEVER resets during playback!)
  const streamOffsets = [];
  const gridSpan = 5.0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      const dx = -gridSpan + (c / 5) * (gridSpan * 2) + ((r % 2) * 0.45 - 0.22);
      const dz = -gridSpan + (r / 4) * (gridSpan * 2);
      const estY = sampleTerrainY(dx, dz, dem, minM, verticalScale);
      const isUpper = estY > 2.2;
      streamOffsets.push({
        dx, dz,
        alt: isUpper ? 0.65 + (r % 2) * 0.22 : 0.45 + (c % 2) * 0.18,
        isUpper
      });
    }
  }

  const needleGeom = new THREE.ConeGeometry(0.075, 0.30, 8);
  const backingGeom = new THREE.ConeGeometry(0.098, 0.34, 8);
  const darkBackMat = new THREE.MeshBasicMaterial({ color: 0x070d19, transparent: true, opacity: 0.78 });
  const underMat = new THREE.MeshBasicMaterial({ color: 0x070d19, transparent: true, opacity: 0.52 });

  const streamers = [];
  streamOffsets.forEach((st, idx) => {
    const dirVec = st.isUpper ? sumDirVec : baseDirVec;
    const spd = st.isUpper ? sumWind : baseWind;
    const colObj = new THREE.Color(st.isUpper ? sumStyle.color : baseStyle.color);
    const curve = buildStreamlineCurve(st, dirVec, dem, minM, verticalScale);

    const underMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.026, 5, false), underMat);
    const lineMat = new THREE.MeshBasicMaterial({ color: colObj.clone(), transparent: true, opacity: 0.68 });
    const lineMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.018, 5, false), lineMat);
    scene3D.weatherGroup.add(underMesh);
    scene3D.weatherGroup.add(lineMesh);

    const dartGroup = new THREE.Group();
    const backCone = new THREE.Mesh(backingGeom, darkBackMat);
    backCone.position.y = -0.01;
    const dartMat = new THREE.MeshBasicMaterial({ color: colObj.clone(), transparent: true, opacity: 0.96 });
    const dart = new THREE.Mesh(needleGeom, dartMat);
    dartGroup.add(backCone);
    dartGroup.add(dart);
    scene3D.weatherGroup.add(dartGroup);

    const speedFactor = Math.max(0.24, Math.min(1.08, spd / 32));
    const animItem = {
      type: "streamer",
      st,
      isUpper: st.isUpper,
      mesh: dartGroup,
      underMesh,
      lineMesh,
      lineMat,
      dartMat,
      curve,
      progress: (idx * 0.173) % 1,
      speedFactor,
      targetSpeedFactor: speedFactor,
      targetColor: colObj.clone()
    };
    scene3D.animatedItems.push(animItem);
    streamers.push(animItem);
  });

  // 8 persistent summit fog/storm puffs (individual materials so each puff fades smoothly!)
  const fogPuffs = [];
  for (let f = 0; f < 8; f++) {
    const puffMat = new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const ang = (f / 8) * Math.PI * 2;
    const rad = 1.1 + (f % 3) * 1.25;
    const ox = sumRing.xz.x + Math.cos(ang) * rad;
    const oz = sumRing.xz.z + Math.sin(ang) * rad;
    const oy = sumRing.groundY + 1.05 + (f % 2) * 0.45;
    const puffGeom = new THREE.SphereGeometry(0.95 + (f % 3) * 0.3, 12, 10);
    puffGeom.scale(1.65, 0.42, 1.35);
    const puff = new THREE.Mesh(puffGeom, puffMat);
    puff.position.set(ox, oy, oz);
    puff.visible = false;
    scene3D.weatherGroup.add(puff);
    const fogItem = {
      type: "fogDrift",
      mesh: puff,
      material: puffMat,
      targetOpacity: 0,
      targetColor: new THREE.Color(0xdbeafe),
      originX: ox,
      originZ: oz,
      phase: f * 1.1
    };
    scene3D.animatedItems.push(fogItem);
    fogPuffs.push(fogItem);
  }

  return {
    resortId: resort.id,
    sumRing,
    baseRing,
    streamers,
    fogPuffs,
    lastSumDirDeg: sumDirFrom,
    lastBaseDirDeg: baseDirFrom,
    precipItem: null,
    precipType: "none"
  };
}

function update3DPrecipLayer(rig, sumWx, sumWind, sumDirVec, smooth) {
  const newType = (sumWx.precipType && sumWx.precipType !== "none") ? sumWx.precipType : "none";
  const isSnow = newType === "snow";
  const isSleet = newType === "sleet";
  const windFactor = Math.max(0.5, sumWind / 18);

  if (newType === "none") {
    if (rig.precipItem) {
      rig.precipItem.targetOpacity = 0;
      if (!smooth && rig.precipItem.material) {
        rig.precipItem.material.opacity = 0;
        if (rig.precipItem.mesh) rig.precipItem.mesh.visible = false;
      }
    }
    return;
  }

  const targetOpacity = isSnow
    ? (sumWx.rate === "HEAVY" ? 0.90 : sumWx.rate === "MOD" ? 0.72 : 0.48)
    : (sumWx.rate === "HEAVY" ? 0.78 : 0.56);
  const targetFallSpeed = isSnow ? (sumWx.rate === "HEAVY" ? 1.85 : 1.25) : 5.4;
  const targetDriftX = sumDirVec.x * windFactor * (isSnow ? 1.5 : 2.2);
  const targetDriftZ = sumDirVec.z * windFactor * (isSnow ? 1.5 : 2.2);
  const targetSway = isSnow ? 0.55 : 0.08;
  const targetSize = isSnow ? (sumWx.rate === "HEAVY" ? 0.34 : 0.26) : 0.16;

  // Same precip type -> keep every 3D particle in place and smoothly adjust speed/opacity/size!
  if (rig.precipItem && rig.precipType === newType) {
    rig.precipItem.targetOpacity = targetOpacity;
    rig.precipItem.targetFallSpeed = targetFallSpeed;
    rig.precipItem.targetDriftX = targetDriftX;
    rig.precipItem.targetDriftZ = targetDriftZ;
    rig.precipItem.targetSway = targetSway;
    rig.precipItem.material.size = targetSize;
    if (!smooth) {
      rig.precipItem.material.opacity = targetOpacity;
      rig.precipItem.fallSpeed = targetFallSpeed;
      rig.precipItem.driftX = targetDriftX;
      rig.precipItem.driftZ = targetDriftZ;
      rig.precipItem.sway = targetSway;
      rig.precipItem.mesh.visible = true;
    }
    return;
  }

  // Different precip type (or first precip): dispose old points safely (never disposing sharedSnowSpriteTex)
  if (rig.precipItem) {
    const oldIdx = scene3D.animatedItems.indexOf(rig.precipItem);
    if (oldIdx >= 0) scene3D.animatedItems.splice(oldIdx, 1);
    if (rig.precipItem.mesh) scene3D.weatherGroup.remove(rig.precipItem.mesh);
    if (rig.precipItem.geometry) rig.precipItem.geometry.dispose();
    if (rig.precipItem.material) rig.precipItem.material.dispose();
    rig.precipItem = null;
  }

  const count = isSnow ? 380 : 240;
  const positions = new Float32Array(count * 3);
  for (let k = 0; k < count; k++) {
    positions[k * 3]     = (Math.random() - 0.5) * 18;
    positions[k * 3 + 1] = Math.random() * 9.5 + 0.2;
    positions[k * 3 + 2] = (Math.random() - 0.5) * 18;
  }
  const pGeom = new THREE.BufferGeometry();
  pGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const pMat = new THREE.PointsMaterial({
    color: isSnow ? 0xe8f9ff : isSleet ? 0xffb366 : 0x56ccf2,
    map: isSnow ? getSnowSpriteTexture() : null,
    size: targetSize,
    transparent: true,
    opacity: smooth ? 0 : targetOpacity,
    depthWrite: false
  });
  const points = new THREE.Points(pGeom, pMat);
  scene3D.weatherGroup.add(points);

  const precipItem = {
    type: "precipCloud",
    mesh: points,
    geometry: pGeom,
    material: pMat,
    count,
    fallSpeed: targetFallSpeed,
    targetFallSpeed,
    driftX: targetDriftX,
    targetDriftX,
    driftZ: targetDriftZ,
    targetDriftZ,
    sway: targetSway,
    targetSway,
    targetOpacity
  };
  scene3D.animatedItems.push(precipItem);
  rig.precipItem = precipItem;
  rig.precipType = newType;
}

// Updates ONLY dynamic 3D weather layers smoothly (preserves clouds, 2D/3D particles, dart progress & camera!)
function apply3DWeatherState(sumCur, baseCur, opts = {}) {
  if (!activeStageContext || !scene3D) return;
  const { resort, dem, minM, verticalScale } = activeStageContext;
  const isPlayback = !!opts.isPlayback;
  const smooth = !!opts.smooth;
  const nightFactor = opts.nightFactor != null
    ? Math.max(0, Math.min(1, Number(opts.nightFactor) || 0))
    : (opts.isNight ? 1 : 0);

  const sumTemp = Math.round(sumCur.temperature_2m);
  const sumWind = Math.round(sumCur.wind_speed_10m);
  const sumGust = Math.round(sumCur.wind_gusts_10m);
  const sumDirFrom = sumCur.wind_direction_10m != null ? Math.round(sumCur.wind_direction_10m) : 270;
  const sumCompass = degToCompass(sumDirFrom);
  const sumBlowToDeg = (sumDirFrom + 180) % 360;
  const sumStyle = getWindIntensityStyle(sumWind, sumGust);

  const baseTemp = Math.round(baseCur.temperature_2m);
  const baseWind = Math.round(baseCur.wind_speed_10m);
  const baseGust = Math.round(baseCur.wind_gusts_10m);
  const baseDirFrom = baseCur.wind_direction_10m != null ? Math.round(baseCur.wind_direction_10m) : 270;
  const baseCompass = degToCompass(baseDirFrom);
  const baseBlowToDeg = (baseDirFrom + 180) % 360;
  const baseStyle = getWindIntensityStyle(baseWind, baseGust);

  const overrideWx = (!isPlayback && weatherFxOverride !== "auto") ? getPreviewWeatherState(weatherFxOverride) : null;
  const sumWx = overrideWx || classifyWeatherState(sumCur);
  const baseWx = overrideWx || classifyWeatherState(baseCur);

  if (atmosphereFX) {
    atmosphereFX.configure(sumWx, sumWind, sumDirFrom, nightFactor, smooth);
  }

  // 1. Non-destructive HUD & smoothly rotating Wind Compass update
  ensureHudOverlayDOM(resort);
  const sumToCompass = degToCompass(sumBlowToDeg);
  const baseToCompass = degToCompass(baseBlowToDeg);
  const fcstTag = isPlayback ? ` <span style="color:var(--gold);">&bull; FCST</span>` : "";

  const sumCard = document.getElementById("hud-sum-card");
  if (sumCard) sumCard.style.setProperty("--hud-color", sumStyle.color);
  const sumHdr = document.getElementById("hud-sum-header");
  if (sumHdr) sumHdr.innerHTML = `SUMMIT (${resort.elevations[0].feet.toLocaleString()}') &bull; ${sumStyle.label}${fcstTag}`;
  const sumTempEl = document.getElementById("hud-sum-temp");
  if (sumTempEl) sumTempEl.textContent = `${sumTemp}°F`;
  const sumWindEl = document.getElementById("hud-sum-wind");
  if (sumWindEl) sumWindEl.textContent = `${sumCompass} ${sumWind} MPH (G ${sumGust})`;
  const sumSubEl = document.getElementById("hud-sum-sub");
  if (sumSubEl) sumSubEl.textContent = `BLOWING TO ${sumBlowToDeg}° (${sumToCompass})`;
  const sumIconKey = `${sumWx.sky}_${sumWx.precipType}_${sumWx.rate}`;
  if (sumIconKey !== hud3DState.lastSumIconKey) {
    hud3DState.lastSumIconKey = sumIconKey;
    const sumIconEl = document.getElementById("hud-sum-icon");
    if (sumIconEl) sumIconEl.innerHTML = renderSkyIconSvg(sumWx, 0, 0, 0.95);
  }
  const sumSkyEl = document.getElementById("hud-sum-sky");
  if (sumSkyEl) {
    sumSkyEl.style.background = `${sumWx.color}22`;
    sumSkyEl.style.color = sumWx.color;
    sumSkyEl.textContent = `SKY / PRECIP: ${sumWx.label}`;
  }

  const baseCard = document.getElementById("hud-base-card");
  if (baseCard) baseCard.style.setProperty("--hud-color", baseStyle.color);
  const baseHdr = document.getElementById("hud-base-header");
  if (baseHdr) baseHdr.innerHTML = `BASE (${resort.elevations[2].feet.toLocaleString()}') &bull; ${baseStyle.label}${fcstTag}`;
  const baseTempEl = document.getElementById("hud-base-temp");
  if (baseTempEl) baseTempEl.textContent = `${baseTemp}°F`;
  const baseWindEl = document.getElementById("hud-base-wind");
  if (baseWindEl) baseWindEl.textContent = `${baseCompass} ${baseWind} MPH (G ${baseGust})`;
  const baseSubEl = document.getElementById("hud-base-sub");
  if (baseSubEl) baseSubEl.textContent = `BLOWING TO ${baseBlowToDeg}° (${baseToCompass})`;
  const baseIconKey = `${baseWx.sky}_${baseWx.precipType}_${baseWx.rate}`;
  if (baseIconKey !== hud3DState.lastBaseIconKey) {
    hud3DState.lastBaseIconKey = baseIconKey;
    const baseIconEl = document.getElementById("hud-base-icon");
    if (baseIconEl) baseIconEl.innerHTML = renderSkyIconSvg(baseWx, 0, 0, 0.95);
  }
  const baseSkyEl = document.getElementById("hud-base-sky");
  if (baseSkyEl) {
    baseSkyEl.style.background = `${baseWx.color}22`;
    baseSkyEl.style.color = baseWx.color;
    baseSkyEl.textContent = `SKY / PRECIP: ${baseWx.label}`;
  }

  // Smooth shortest-arc Wind Compass arrow rotation (never snaps across North!)
  hud3DState.sumCompassAngle = advanceUnwrappedAngle(hud3DState.sumCompassAngle, sumBlowToDeg);
  hud3DState.baseCompassAngle = advanceUnwrappedAngle(hud3DState.baseCompassAngle, baseBlowToDeg);

  const compWidget = document.getElementById("hud-compass-widget");
  if (compWidget) compWidget.style.borderColor = sumStyle.color;
  const compDir = document.getElementById("hud-compass-dir");
  if (compDir) {
    compDir.style.color = sumStyle.color;
    compDir.textContent = sumToCompass;
  }
  const sumG = document.getElementById("hud-compass-sum-g");
  if (sumG) sumG.style.transform = `rotate(${hud3DState.sumCompassAngle.toFixed(1)}deg)`;
  const baseG = document.getElementById("hud-compass-base-g");
  if (baseG) baseG.style.transform = `rotate(${hud3DState.baseCompassAngle.toFixed(1)}deg)`;
  const sumLine = document.getElementById("hud-compass-sum-line");
  const sumPoly = document.getElementById("hud-compass-sum-poly");
  if (sumLine) sumLine.setAttribute("stroke", sumStyle.color);
  if (sumPoly) sumPoly.setAttribute("fill", sumStyle.color);
  const baseLine = document.getElementById("hud-compass-base-line");
  const basePoly = document.getElementById("hud-compass-base-poly");
  if (baseLine) baseLine.setAttribute("stroke", baseStyle.color);
  if (basePoly) basePoly.setAttribute("fill", baseStyle.color);
  const compRead = document.getElementById("hud-compass-readout");
  if (compRead) {
    compRead.innerHTML = `
      <div><strong style="color:${sumStyle.color};">SUMMIT:</strong> ${sumWind} mph (G ${sumGust}) &rarr; ${sumToCompass}</div>
      <div><strong style="color:${baseStyle.color};">BASE:</strong> ${baseWind} mph (G ${baseGust}) &rarr; ${baseToCompass}</div>
    `;
  }

  // 2. Smooth Three.js lighting & fog targets (blended continuously with nightFactor)
  let dayFogHex = 0x0d1729, dayFogDensity = 0.019, dayDir = 1.05, dayHemi = 1.0;
  if (sumWx.sky === "fog") {
    dayFogHex = 0x283649; dayFogDensity = 0.032; dayDir = 0.75; dayHemi = 0.95;
  } else if (sumWx.sky === "clear" || sumWx.sky === "mostly_clear") {
    dayFogHex = 0x0d213f; dayFogDensity = 0.012; dayDir = 1.35; dayHemi = 1.05;
  } else if (sumWx.precipType === "snow") {
    dayFogHex = 0x162944; dayFogDensity = 0.022; dayDir = 1.05; dayHemi = 1.0;
  }
  const nightFogCol = new THREE.Color(sumWx.sky === "fog" ? 0x111a2c : 0x060b18);
  const targetFogCol = new THREE.Color(dayFogHex).lerp(nightFogCol, nightFactor);
  const targetFogDensity = lerpVal(dayFogDensity, sumWx.sky === "fog" ? 0.032 : 0.021, nightFactor);
  const targetDir = lerpVal(dayDir, 0.55, nightFactor);
  const targetHemi = lerpVal(dayHemi, 0.62, nightFactor);

  if (scene3D.lightingTargets) {
    scene3D.lightingTargets.fogColor.copy(targetFogCol);
    scene3D.lightingTargets.fogDensity = targetFogDensity;
    scene3D.lightingTargets.dirIntensity = targetDir;
    scene3D.lightingTargets.hemiIntensity = targetHemi;
  }
  if (!smooth) {
    scene3D.scene.fog = new THREE.FogExp2(targetFogCol.getHex(), targetFogDensity);
    scene3D.dirLight.intensity = targetDir;
    if (scene3D.hemiLight) scene3D.hemiLight.intensity = targetHemi;
  }

  // 3. Persistent 3D weather rig (zero dart teleporting, smooth 3D precip/fog fades!)
  const sumDirVec = windFromDegTo3DDir(sumDirFrom);
  const baseDirVec = windFromDegTo3DDir(baseDirFrom);
  if (!smooth || !scene3D.weatherRig || scene3D.weatherRig.resortId !== resort.id) {
    scene3D.weatherRig = createPersistentWeatherRig(
      resort, dem, minM, verticalScale,
      sumDirFrom, baseDirFrom, sumWind, baseWind, sumStyle, baseStyle
    );
  } else {
    const rig = scene3D.weatherRig;
    const sumCol = new THREE.Color(sumStyle.color);
    const baseCol = new THREE.Color(baseStyle.color);
    rig.sumRing.mat.color.copy(sumCol);
    rig.baseRing.mat.color.copy(baseCol);

    const sumDelta = Math.abs(((sumDirFrom - rig.lastSumDirDeg + 540) % 360) - 180);
    const baseDelta = Math.abs(((baseDirFrom - rig.lastBaseDirDeg + 540) % 360) - 180);
    const rebuildSum = sumDelta >= 2.5;
    const rebuildBase = baseDelta >= 2.5;
    if (rebuildSum) rig.lastSumDirDeg = sumDirFrom;
    if (rebuildBase) rig.lastBaseDirDeg = baseDirFrom;

    for (let i = 0; i < rig.streamers.length; i++) {
      const s = rig.streamers[i];
      const spd = s.isUpper ? sumWind : baseWind;
      s.targetSpeedFactor = Math.max(0.24, Math.min(1.08, spd / 32));
      s.targetColor.copy(s.isUpper ? sumCol : baseCol);

      if ((s.isUpper && rebuildSum) || (!s.isUpper && rebuildBase)) {
        const newCurve = buildStreamlineCurve(s.st, s.isUpper ? sumDirVec : baseDirVec, dem, minM, verticalScale);
        s.curve = newCurve;
        const oldUnder = s.underMesh.geometry;
        const oldLine = s.lineMesh.geometry;
        s.underMesh.geometry = new THREE.TubeGeometry(newCurve, 18, 0.026, 5, false);
        s.lineMesh.geometry = new THREE.TubeGeometry(newCurve, 18, 0.018, 5, false);
        if (oldUnder) oldUnder.dispose();
        if (oldLine) oldLine.dispose();
      }
    }
  }

  // Update 3D volumetric precip & summit fog puffs smoothly
  const rig = scene3D.weatherRig;
  update3DPrecipLayer(rig, sumWx, sumWind, sumDirVec, smooth);

  const showFog = sumWx.sky === "fog" || sumWx.sky === "storm";
  const fogTargetOpacity = sumWx.sky === "fog" ? 0.24 : sumWx.sky === "storm" ? 0.20 : 0;
  const fogTargetColor = new THREE.Color(sumWx.sky === "fog" ? 0xdbeafe : 0x64748b);
  for (let f = 0; f < rig.fogPuffs.length; f++) {
    const fp = rig.fogPuffs[f];
    fp.targetOpacity = (showFog && (sumWx.sky === "fog" || f < 5)) ? fogTargetOpacity : 0;
    fp.targetColor.copy(fogTargetColor);
    if (!smooth) {
      fp.material.opacity = fp.targetOpacity;
      fp.material.color.copy(fogTargetColor);
      fp.mesh.visible = fp.targetOpacity > 0.006;
    }
  }
}

function renderActivePlaybackFrame(smooth = true, uiOpts = {}) {
  if (!activeStageContext || !mapPlayback.frames.length) return;
  const maxIdx = mapPlayback.frames.length - 1;
  mapPlayback.pos = Math.max(0, Math.min(maxIdx, mapPlayback.pos));
  const sample = getInterpolatedPlaybackSample(mapPlayback.pos);
  if (!sample) return;
  apply3DWeatherState(sample.sumCur, sample.baseCur, {
    isPlayback: true,
    isPlaying: mapPlayback.playing,
    isNight: sample.isNight,
    nightFactor: sample.nightFactor,
    smooth
  });
  syncPlaybackControlsUI(sample, uiOpts);
}

// Called every frame from Three.js requestAnimationFrame loop for buttery 60fps time-lapse!
function stepMapPlayback(dt) {
  if (!mapPlayback.playing || !activeStageContext || !mapPlayback.frames.length) return;
  if (!["cannon", "waterville", "bretton"].includes(activeView)) return;

  const maxIdx = mapPlayback.frames.length - 1;
  if (maxIdx <= 0) return;

  const hrsPerSec = mapPlayback.windowMode === "24h" ? 1.05 : 0.65;
  if (mapPlayback.pos >= maxIdx) {
    mapPlayback.endHoldSec += dt;
    if (mapPlayback.endHoldSec >= 0.85) {
      mapPlayback.endHoldSec = 0;
      mapPlayback.pos = 0;
      mapPlayback.lastApplySec = 0;
      renderActivePlaybackFrame(true);
    }
    return;
  }

  mapPlayback.pos = Math.min(maxIdx, mapPlayback.pos + dt * hrsPerSec);

  // Smoothly glide slider thumb at 60fps
  const slider = document.getElementById("playback-slider");
  if (slider) slider.value = mapPlayback.pos.toFixed(2);

  // Apply interpolated weather state ~12x/sec (or immediately when displayed time changes)
  mapPlayback.lastApplySec += dt;
  const sample = getInterpolatedPlaybackSample(mapPlayback.pos);
  const stampKey = sample ? `${sample.dayTag}_${sample.shortTime}` : "";
  if (mapPlayback.lastApplySec >= 0.085 || stampKey !== mapPlayback.lastStampKey || mapPlayback.pos >= maxIdx) {
    mapPlayback.lastApplySec = 0;
    mapPlayback.lastStampKey = stampKey;
    renderActivePlaybackFrame(true);
  }
}

function toggleMapPlayback() {
  if (!activeStageContext) return;
  if (!mapPlayback.frames.length) {
    mapPlayback.frames = buildMapPlaybackFrames(activeStageContext.dataPack, mapPlayback.dayOffset, mapPlayback.windowMode);
  }
  if (!mapPlayback.frames.length) return;

  if (mapPlayback.playing) {
    stopMapPlaybackTimer();
    syncPlaybackControlsUI();
    return;
  }

  if (!mapPlayback.active) {
    mapPlayback.active = true;
    mapPlayback.pos = 0;
  } else if (mapPlayback.pos >= mapPlayback.frames.length - 1) {
    mapPlayback.pos = 0;
  }
  mapPlayback.playing = true;
  mapPlayback.endHoldSec = 0;
  mapPlayback.lastApplySec = 0;
  renderActivePlaybackFrame(true);
  trackEvent("map_playback_started", {
    resort: activeStageContext.resort.id,
    day: mapPlayback.dayOffset === 1 ? "tomorrow" : "today",
    window: mapPlayback.windowMode
  });
}

function onPlaybackScrub(val) {
  if (!activeStageContext) return;
  stopMapPlaybackTimer();
  if (!mapPlayback.frames.length) {
    mapPlayback.frames = buildMapPlaybackFrames(activeStageContext.dataPack, mapPlayback.dayOffset, mapPlayback.windowMode);
  }
  if (!mapPlayback.frames.length) return;
  mapPlayback.active = true;
  const parsed = parseFloat(val);
  mapPlayback.pos = Math.max(0, Math.min(mapPlayback.frames.length - 1, isNaN(parsed) ? 0 : parsed));
  renderActivePlaybackFrame(true, { skipSliderSync: true });
}

function setPlaybackDay(offset) {
  const newDay = offset === 1 ? 1 : 0;
  mapPlayback.dayOffset = newDay;
  if (!activeStageContext) {
    syncPlaybackControlsUI();
    return;
  }
  const prevSample = mapPlayback.active ? getInterpolatedPlaybackSample(mapPlayback.pos) : null;
  const prevHour = prevSample ? Math.round(prevSample.hourFloat) : null;
  mapPlayback.frames = buildMapPlaybackFrames(activeStageContext.dataPack, mapPlayback.dayOffset, mapPlayback.windowMode);

  if (mapPlayback.active || newDay === 1) {
    mapPlayback.active = true;
    const matchIdx = prevHour != null ? mapPlayback.frames.findIndex((f) => f.hour === prevHour) : -1;
    mapPlayback.pos = matchIdx >= 0 ? matchIdx : 0;
    mapPlayback.endHoldSec = 0;
    renderActivePlaybackFrame(true);
  } else {
    mapPlayback.pos = 0;
    syncPlaybackControlsUI();
  }
}

function setPlaybackWindow(mode) {
  const newMode = mode === "24h" ? "24h" : "ski";
  const prevSample = mapPlayback.active ? getInterpolatedPlaybackSample(mapPlayback.pos) : null;
  const prevHour = prevSample ? Math.round(prevSample.hourFloat) : null;

  mapPlayback.windowMode = newMode;
  if (!activeStageContext) {
    syncPlaybackControlsUI();
    return;
  }
  mapPlayback.frames = buildMapPlaybackFrames(activeStageContext.dataPack, mapPlayback.dayOffset, mapPlayback.windowMode);

  if (mapPlayback.active) {
    const matchIdx = prevHour != null ? mapPlayback.frames.findIndex((f) => f.hour === prevHour) : -1;
    mapPlayback.pos = matchIdx >= 0 ? matchIdx : 0;
    mapPlayback.endHoldSec = 0;
    renderActivePlaybackFrame(true);
  } else {
    mapPlayback.pos = 0;
    syncPlaybackControlsUI();
  }
}

function resetMapPlaybackToLive(skipRender = false) {
  stopMapPlaybackTimer();
  mapPlayback.active = false;
  mapPlayback.pos = 0;
  mapPlayback.lastStampKey = "";
  mapPlayback.lastApplySec = 0;
  if (!skipRender && activeStageContext) {
    const sumPack = activeStageContext.dataPack.elevData.summit;
    const basePack = activeStageContext.dataPack.elevData.base;
    const sumCur = (sumPack.rrfs || sumPack.gfs).current || sumPack.gfs.current;
    const baseCur = (basePack.rrfs || basePack.gfs).current || basePack.gfs.current;
    apply3DWeatherState(sumCur, baseCur, { isPlayback: false, isPlaying: false, isNight: false, nightFactor: 0, smooth: true });
  }
  syncPlaybackControlsUI();
}

async function renderMountainProfileOverlay(dataPack) {
  // Stamp token BEFORE any async work to eliminate rapid-tab-switch race conditions!
  const myToken = ++renderSeqId;
  const resort = dataPack.resort;
  stopMapPlaybackTimer();
  mapPlayback.active = false;
  mapPlayback.pos = 0;
  init3DEngineIfNeeded();

  const sumPack = dataPack.elevData.summit;
  const basePack = dataPack.elevData.base;
  const sumCur = (sumPack.rrfs || sumPack.gfs).current || sumPack.gfs.current;
  const baseCur = (basePack.rrfs || basePack.gfs).current || basePack.gfs.current;

  const linksHtml = (resort.reportLinks || [{ label: "OFFICIAL TRAIL MAP", url: resort.trailMapUrl }])
    .map((lnk) => `<a href="${lnk.url}" target="_blank" rel="noopener" class="resort-ext-link" onclick="trackEvent('report_link_clicked',{resort:'${resort.id}',label:'${lnk.label}'})">${lnk.label} &#8599;</a>`)
    .join(" ");
  document.getElementById("stage-aspect-badge").innerHTML =
    `<span class="resort-report-links"><span style="color:#e2e8f0;">${resort.name.toUpperCase()}</span> ${linksHtml}</span>`;

  const dem = await fetchResortDEM(resort);
  if (myToken !== renderSeqId || !scene3D) return;

  // Properly dispose previous geometries & materials (prevents mobile WebGL leaks!)
  disposeDynamicGroup(scene3D.terrainGroup);
  disposeDynamicGroup(scene3D.weatherGroup);
  scene3D.weatherRig = null;
  scene3D.animatedItems.length = 0;
  scene3D.projectedLabels.length = 0;
  const labelsLayer = document.getElementById("labels-3d-layer");
  if (labelsLayer) labelsLayer.innerHTML = "";

  function register3DLabel(text, worldPos, cssClass, colorHexStr, priority = 10, isLift = false) {
    if (!labelsLayer) return;
    const div = document.createElement("div");
    div.className = `label-3d-tag ${cssClass}`;
    if (colorHexStr) div.style.setProperty("--tag-col", colorHexStr);
    div.textContent = text;
    labelsLayer.appendChild(div);
    scene3D.projectedLabels.push({ el: div, worldPos, priority, isLift, textLen: text.length });
  }

  const worldSize = 14;
  const minM = Math.min(...dem.elevMeters);
  const maxM = Math.max(...dem.elevMeters);
  const reliefM = Math.max(150, maxM - minM);
  const verticalScale = 4.6 / reliefM;

  activeStageContext = { dataPack, resort, dem, minM, verticalScale };

  // 1. Build 3D Terrain Mesh into static terrainGroup
  const geom = new THREE.PlaneGeometry(worldSize, worldSize, dem.gridN - 1, dem.gridN - 1);
  geom.rotateX(-Math.PI / 2);
  const posAttr = geom.attributes.position;
  const colors = [];

  const cValley = new THREE.Color(0x111d34);
  const cMid = new THREE.Color(0x1d3557);
  const cUpper = new THREE.Color(0x3a6b8c);
  const cSnow = new THREE.Color(0x9ec5d6);

  for (let i = 0; i < posAttr.count; i++) {
    const elevM = dem.elevMeters[i];
    posAttr.setY(i, Math.max(0.1, (elevM - minM) * verticalScale));
    const normH = (elevM - minM) / reliefM;
    const col = new THREE.Color();
    if (normH < 0.38) col.lerpColors(cValley, cMid, normH / 0.38);
    else if (normH < 0.76) col.lerpColors(cMid, cUpper, (normH - 0.38) / 0.38);
    else col.lerpColors(cUpper, cSnow, (normH - 0.76) / 0.24);
    colors.push(col.r, col.g, col.b);
  }
  geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geom.computeVertexNormals();

  const initialReliefMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.82,
    metalness: 0.08
  });
  const terrainMesh = new THREE.Mesh(geom, initialReliefMat);
  scene3D.terrainGroup.add(terrainMesh);

  // Subtle wireframe contour overlay (declared BEFORE async texture swap!)
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    wireframe: true,
    transparent: true,
    opacity: 0.14
  });
  const wireMesh = new THREE.Mesh(geom, wireMat);
  wireMesh.position.y = 0.015;
  scene3D.terrainGroup.add(wireMesh);

  const statusEl = document.getElementById("dem-source-status");
  const requestedLabel = activeTopoLayer === "usgs" ? "USGS TOPO" : "OPENTOPOMAP";
  statusEl.textContent = `LOADING ${requestedLabel}... • 24×24 DEM`;

  buildTopoMapTexture(resort, dem, activeTopoLayer).then(({ tex, sourceLabel }) => {
    if (!tex || !scene3D || myToken !== renderSeqId) return;
    const topoMat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: false });
    if (terrainMesh.material && terrainMesh.material.dispose) terrainMesh.material.dispose();
    terrainMesh.material = topoMat;
    terrainMesh.material.needsUpdate = true;
    wireMesh.material.opacity = 0.06;
    statusEl.textContent = `DRAG TO ORBIT • 24×24 DEM + ${sourceLabel}`;
  }).catch(() => {});

  // 2. True North Indicator Arrow (-Z = North)
  const northArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, 0, -1),
    new THREE.Vector3(0, 0.15, worldSize / 2 + 0.9),
    1.8, 0x00e5ff, 0.55, 0.38
  );
  scene3D.terrainGroup.add(northArrow);

  // 3. Exact OpenStreetMap 3D Ski Lifts (Elevated Haul Cables + 3D Pylon Towers + Toggleable Lift Names)
  const osmLifts = (window.STATIC_LIFTS_DATA && window.STATIC_LIFTS_DATA[resort.id]) || [];
  if (osmLifts.length) {
    const pylonMat = new THREE.MeshBasicMaterial({ color: 0xffb36b, transparent: true, opacity: 0.65 });
    const halfW = worldSize / 2 - 0.1;

    osmLifts.forEach((lift, lIdx) => {
      if (!lift.points || lift.points.length < 2) return;
      const isSignature = lift.type === "cable_car" || lift.type === "gondola";
      const cableH = isSignature ? 0.25 : 0.19;
      // Warm, pleasant semi-transparent alpine orange floating cleanly above OpenTopoMap's black lift line
      const liftOrange = isSignature ? "#ff7b1a" : "#ff9436";
      const colHex = new THREE.Color(liftOrange).getHex();

      // Convert exact OSM nodes to 3D terrain points (filtering any outside DEM box)
      const node3Ds = [];
      lift.points.forEach(([lat, lon]) => {
        const xz = latLonToSceneXZ(lat, lon, dem);
        if (Math.abs(xz.x) > halfW || Math.abs(xz.z) > halfW) return;
        const gy = sampleTerrainY(xz.x, xz.z, dem, minM, verticalScale);
        node3Ds.push({ x: xz.x, gy, z: xz.z, y: gy + cableH });
      });
      if (node3Ds.length < 2) return;

      // Single sleek elevated semi-transparent orange haul-rope cable
      const curvePts = node3Ds.map((p) => new THREE.Vector3(p.x, p.y, p.z));
      const liftCurve = new THREE.CatmullRomCurve3(curvePts);
      const segs = Math.max(12, node3Ds.length * 3);

      const cableMat = new THREE.MeshBasicMaterial({
        color: colHex,
        transparent: true,
        opacity: isSignature ? 0.80 : 0.72
      });
      scene3D.terrainGroup.add(new THREE.Mesh(
        new THREE.TubeGeometry(liftCurve, segs, isSignature ? 0.032 : 0.023, 6, false),
        cableMat
      ));

      // 3D Vertical Lift Towers / Pylons along the lift line for crisp 3D relief
      const maxTowers = 8;
      const towerStep = Math.max(1, Math.ceil((node3Ds.length - 2) / maxTowers));
      const termMat = new THREE.MeshBasicMaterial({ color: colHex, transparent: true, opacity: 0.84 });
      for (let t = 0; t < node3Ds.length; t++) {
        const isTerminal = t === 0 || t === node3Ds.length - 1;
        if (!isTerminal && t % towerStep !== 0) continue;
        const p = node3Ds[t];
        const postH = cableH + 0.04;
        const postR = isTerminal ? 0.044 : 0.020;
        const postGeom = new THREE.CylinderGeometry(postR * 0.75, postR, postH, 6);
        const post = new THREE.Mesh(postGeom, isTerminal ? termMat : pylonMat);
        post.position.set(p.x, p.gy + postH / 2 - 0.02, p.z);
        scene3D.terrainGroup.add(post);

        if (!isTerminal) {
          const armGeom = new THREE.BoxGeometry(0.10, 0.016, 0.020);
          const arm = new THREE.Mesh(armGeom, pylonMat);
          arm.position.set(p.x, p.y, p.z);
          scene3D.terrainGroup.add(arm);
        }
      }

      // Floating 3D lift name label at midpoint (toggled cleanly by Lift Names button!)
      const midPt = liftCurve.getPointAt(0.5);
      register3DLabel(
        lift.name.toUpperCase(),
        new THREE.Vector3(midPt.x, midPt.y + 0.16, midPt.z),
        "label-3d-lift",
        liftOrange,
        isSignature ? 12 : 20 + lIdx,
        true
      );
    });
  }

  // 4. Peak & Base Markers + Projected 3D Labels
  if (resort.geoFeatures && resort.geoFeatures.peaks) {
    resort.geoFeatures.peaks.forEach((pk) => {
      const xz = latLonToSceneXZ(pk.lat, pk.lon, dem);
      const gy = sampleTerrainY(xz.x, xz.z, dem, minM, verticalScale);
      const pkColorHex = new THREE.Color(pk.color).getHex();
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshBasicMaterial({ color: pkColorHex })
      );
      dot.position.set(xz.x, gy + 0.12, xz.z);
      scene3D.terrainGroup.add(dot);

      const labelClass = pk.type === "base" ? "label-3d-base" : "label-3d-peak";
      const yOffset = pk.type === "base" ? 0.15 : 0.42;
      register3DLabel(pk.name, new THREE.Vector3(xz.x, gy + yOffset, xz.z), labelClass, pk.color, pk.type === "peak" ? 1 : 5);
    });
  }

  // 5. Render initial Live 3D weather layers & prime self-contained playback frames
  apply3DWeatherState(sumCur, baseCur, { isPlayback: false, isPlaying: false, isNight: false });
  mapPlayback.frames = buildMapPlaybackFrames(dataPack, mapPlayback.dayOffset, mapPlayback.windowMode);
  syncPlaybackControlsUI();

  if (scene3D.syncSize) scene3D.syncSize();
  scene3D.orbit.currentResort = resort;
  scene3D.applyPreset(activeCamPreset);
  requestAnimationFrame(() => {
    if (scene3D && scene3D.syncSize) scene3D.syncSize();
    if (scene3D && scene3D.applyPreset) scene3D.applyPreset(activeCamPreset);
  });
}

// =============================================================================
// 5-DAY FORECAST, SCORING, VIEWS & 48-HOUR THERMAL CHART
// =============================================================================
let todayBestResortId = "pick";

function jumpToTodayBest() {
  switchView(todayBestResortId || "pick");
}

function getLocalDateStr(d = new Date()) {
  const pad2 = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

// Evaluate wind strictly during ski-operations hours (8:00 AM - 4:00 PM)
function computeSkiDayWind(hourly, dateStr, maxGustTh, fallbackWind, fallbackGust) {
  if (!hourly || !Array.isArray(hourly.time)) {
    const isHold = (fallbackWind >= 35) || (fallbackGust > maxGustTh + 5);
    return { skiMaxWind: Math.round(fallbackWind || 0), skiMaxGust: Math.round(fallbackGust || 0), highWindHrs: isHold ? 3 : 0, isWindHold: isHold, hasSkiWindow: false };
  }
  const winds = [];
  const gusts = [];
  let highWindHrs = 0;
  for (let idx = 0; idx < hourly.time.length; idx++) {
    const t = hourly.time[idx];
    if (!t || !t.startsWith(dateStr)) continue;
    const hr = parseInt(t.slice(11, 13), 10);
    if (isNaN(hr) || hr < 8 || hr > 16) continue;
    const w = hourly.wind_speed_10m ? (hourly.wind_speed_10m[idx] || 0) : 0;
    const g = hourly.wind_gusts_10m ? (hourly.wind_gusts_10m[idx] || 0) : 0;
    winds.push(w);
    gusts.push(g);
    // Operational hold threshold: sustained >= 32 mph OR gusts > user threshold during 8a-4p
    if (w >= 32 || g > maxGustTh) highWindHrs++;
  }
  if (!winds.length) {
    const isHold = (fallbackWind >= 35) || (fallbackGust > maxGustTh + 5);
    return { skiMaxWind: Math.round(fallbackWind || 0), skiMaxGust: Math.round(fallbackGust || 0), highWindHrs: isHold ? 3 : 0, isWindHold: isHold, hasSkiWindow: false };
  }
  const skiMaxWind = Math.round(Math.max(...winds));
  const skiMaxGust = Math.round(Math.max(...gusts));
  // Trigger Wind Hold ONLY if sustained ski-day wind >= 35 mph OR >= 2 hours of high wind/gusts between 8am-4pm
  const isWindHold = (skiMaxWind >= 35) || (skiMaxGust > maxGustTh && highWindHrs >= 2);
  return { skiMaxWind, skiMaxGust, highWindHrs, isWindHold, hasSkiWindow: true };
}

// Compute actual Past 24h and Past 48h Summit snowfall from hourly history (&past_days=2)
function computeSnowHistory(dataPack) {
  const sumPack = dataPack.elevData.summit;
  const gfsH = sumPack.gfs && sumPack.gfs.hourly;
  const rrfsH = sumPack.rrfs && sumPack.rrfs.hourly;
  const nowMs = Date.now();
  const h24Ms = 24 * 3600 * 1000;
  const h48Ms = 48 * 3600 * 1000;

  const pickBestHistory = (hObj) => {
    if (!hObj || !Array.isArray(hObj.time) || !Array.isArray(hObj.snowfall)) return null;
    let p24 = 0, p48 = 0, count24 = 0, count48 = 0;
    for (let i = 0; i < hObj.time.length; i++) {
      const ms = new Date(hObj.time[i]).getTime();
      if (isNaN(ms) || ms > nowMs) continue;
      const age = nowMs - ms;
      const sn = hObj.snowfall[i] || 0;
      if (age <= h24Ms) { p24 += sn; count24++; }
      if (age <= h48Ms) { p48 += sn; count48++; }
    }
    return count48 >= 12 ? { past24h: p24, past48h: p48, count24, count48 } : null;
  };

  // Prefer RRFS when it covers full past 48h, otherwise blend/fall back to GFS
  const rrfsHist = pickBestHistory(rrfsH);
  const gfsHist = pickBestHistory(gfsH);
  if (rrfsHist && rrfsHist.count48 >= 36) return { past24h: rrfsHist.past24h, past48h: rrfsHist.past48h, hasHistory: true };
  if (gfsHist) {
    const p24 = rrfsHist && rrfsHist.count24 >= 18 ? Math.max(rrfsHist.past24h, gfsHist.past24h) : gfsHist.past24h;
    return { past24h: p24, past48h: Math.max(p24, gfsHist.past48h), hasHistory: true };
  }
  return { past24h: 0, past48h: 0, hasHistory: false };
}

// Compute upcoming Next 24h snowfall starting from current hour
function computeNext24hSnow(src, fallbackSrc) {
  const hObj = (src && src.hourly && src.hourly.time) ? src.hourly : (fallbackSrc && fallbackSrc.hourly);
  if (!hObj || !Array.isArray(hObj.time) || !Array.isArray(hObj.snowfall)) return 0;
  const nowMs = Date.now() - 30 * 60 * 1000;
  let start = hObj.time.findIndex((t) => new Date(t).getTime() >= nowMs);
  if (start < 0) start = 0;
  return hObj.snowfall.slice(start, start + 24).reduce((a, b) => a + (b || 0), 0);
}

function computeResort5Day(dataPack) {
  const resort = dataPack.resort;
  const sumGfs = dataPack.elevData.summit.gfs;
  const midGfs = dataPack.elevData.mid.gfs;
  const baseGfs = dataPack.elevData.base.gfs;
  const sumRrfs = dataPack.elevData.summit.rrfs;
  const midRrfs = dataPack.elevData.mid.rrfs;
  const baseRrfs = dataPack.elevData.base.rrfs;

  const maxTempTh = parseFloat(document.getElementById("th-temp").value) || 28;
  const maxSnowLineTh = parseFloat(document.getElementById("th-snowline").value) || 2200;
  const maxGustTh = parseFloat(document.getElementById("th-gust").value) || 40;
  const minSnowTh = parseFloat(document.getElementById("th-snow").value) || 2;

  // Locate TODAY in daily.time (handles both &past_days=2 and legacy snapshots seamlessly)
  const todayStr = getLocalDateStr();
  let startDayIdx = sumGfs.daily.time.findIndex((t) => t >= todayStr);
  if (startDayIdx < 0) startDayIdx = Math.max(0, sumGfs.daily.time.length - 5);

  const days = [];
  const totalDays = Math.min(5, sumGfs.daily.time.length - startDayIdx);
  for (let offset = 0; offset < totalDays; offset++) {
    const i = startDayIdx + offset;
    const dateStr = sumGfs.daily.time[i];
    const dateObj = new Date(dateStr + "T12:00:00");
    const dayLabel = dateObj.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
    const shortDay = dateObj.toLocaleDateString([], { weekday: "short", day: "numeric" });

    let bMin = Math.round(baseGfs.daily.temperature_2m_min[i]);
    let bMax = Math.round(baseGfs.daily.temperature_2m_max[i]);
    let mMin = Math.round(midGfs.daily.temperature_2m_min[i]);
    let mMax = Math.round(midGfs.daily.temperature_2m_max[i]);
    let sMin = Math.round(sumGfs.daily.temperature_2m_min[i]);
    let sMax = Math.round(sumGfs.daily.temperature_2m_max[i]);

    let sSnow = sumGfs.daily.snowfall_sum[i] || 0;
    let bSnow = baseGfs.daily.snowfall_sum[i] || 0;
    let sPrecip = sumGfs.daily.precipitation_sum[i] || 0;
    let fallbackWind = sumGfs.daily.wind_speed_10m_max[i] || 0;
    let fallbackGust = sumGfs.daily.wind_gusts_10m_max[i] || 0;
    let sourceModel = "GFS";
    let hourlyForWind = sumGfs.hourly;

    // Null-safe RRFS 3km blending (checks all 3 elevation bands!)
    if (sumRrfs && midRrfs && baseRrfs && sumRrfs.hourly && midRrfs.hourly && baseRrfs.hourly) {
      const rrfsIdxs = sumRrfs.hourly.time
        .map((t, idx) => (t && t.startsWith(dateStr) ? idx : -1))
        .filter((idx) => idx !== -1);

      if (rrfsIdxs.length >= 16) {
        const hSumTemps = rrfsIdxs.map((k) => sumRrfs.hourly.temperature_2m[k]).filter((v) => v != null);
        const hMidTemps = rrfsIdxs.map((k) => midRrfs.hourly.temperature_2m[k]).filter((v) => v != null);
        const hBaseTemps = rrfsIdxs.map((k) => baseRrfs.hourly.temperature_2m[k]).filter((v) => v != null);
        if (hSumTemps.length && hMidTemps.length && hBaseTemps.length) {
          const hSumSnow = rrfsIdxs.reduce((acc, k) => acc + (sumRrfs.hourly.snowfall[k] || 0), 0);
          const hBaseSnow = rrfsIdxs.reduce((acc, k) => acc + (baseRrfs.hourly.snowfall[k] || 0), 0);
          sMin = Math.round(Math.min(...hSumTemps));
          sMax = Math.round(Math.max(...hSumTemps));
          mMin = Math.round(Math.min(...hMidTemps));
          mMax = Math.round(Math.max(...hMidTemps));
          bMin = Math.round(Math.min(...hBaseTemps));
          bMax = Math.round(Math.max(...hBaseTemps));
          sSnow = Math.max(sSnow, hSumSnow);
          bSnow = Math.max(bSnow, hBaseSnow);
          sourceModel = "RRFS";
          hourlyForWind = sumRrfs.hourly;
        }
      }
    }

    // Ski-day wind & wind-hold evaluation strictly during 8:00 AM - 4:00 PM!
    const skiWind = computeSkiDayWind(hourlyForWind, dateStr, maxGustTh, fallbackWind, fallbackGust);
    const sWind = skiWind.skiMaxWind;
    const sGust = skiWind.skiMaxGust;

    // Match freezing level hours by exact dateStr (safe with &past_days=2)
    const flSlice = (sumGfs.hourly.time || [])
      .map((t, idx) => (t && t.startsWith(dateStr) ? sumGfs.hourly.freezing_level_height[idx] : null))
      .filter((v) => v != null);
    const avgFlFt = flSlice.length ? mToFt(flSlice.reduce((a, b) => a + b, 0) / flSlice.length) : null;
    const baseElevFt = resort.elevations[2].feet;
    const snowLineFt = estimateSnowLineFt(baseElevFt, bMax, sMax, avgFlFt);

    let score = 50;
    score += Math.min(35, sSnow * 6.5);
    if (sMax <= 28) score += 16;
    else if (sMax <= 32) score += 10;
    else if (sMax > 38) score -= 18;
    if (sPrecip > 0.1 && snowLineFt > resort.elevations[1].feet) score -= 28;
    const effectiveGust = Math.max(0, sGust - resort.windShelterBonus);
    if (skiWind.isWindHold || effectiveGust > 45) score -= 30;
    else if (effectiveGust > 35) score -= 14;
    else if (effectiveGust <= 22) score += 6;
    score = Math.max(5, Math.min(99, Math.round(score)));

    let signalType = "cold";
    let signalText = "COLD / DRY";
    if (skiWind.isWindHold) {
      signalType = "wind";
      signalText = `WIND HOLD 8A–4P (${sWind}/${sGust})`;
    } else if (sSnow >= minSnowTh && sMax <= maxTempTh && snowLineFt <= maxSnowLineTh) {
      signalType = "go";
      signalText = "POWDER ALERT (GO)";
    } else if (sSnow >= 0.5 && sMax <= 32) {
      signalType = "watch";
      signalText = `SNOW (${sSnow.toFixed(1)}")`;
    } else if (sPrecip > 0.1 && snowLineFt > resort.elevations[0].feet - 400) {
      signalType = "rain";
      signalText = "RAIN / WARM";
    }

    days.push({
      dayIndex: offset, dateStr, dayLabel, shortDay,
      resortId: resort.id, resortName: resort.shortName, summitElev: resort.elevations[0].feet,
      bMin, bMax, mMin, mMax, sMin, sMax, sSnow, bSnow, sPrecip, sWind, sGust,
      isWindHold: skiWind.isWindHold, highWindHrs: skiWind.highWindHrs,
      snowLineFt, sourceModel, score, signalType, signalText
    });
  }
  return days;
}

function renderCurrentView() {
  if (activeView === "sources") {
    renderDataSourcesView();
  }
  if (!store.cannon || !store.waterville || !store.bretton) return;

  const todayAll = [
    computeResort5Day(store.cannon)[0],
    computeResort5Day(store.waterville)[0],
    computeResort5Day(store.bretton)[0]
  ].filter(Boolean);

  const rankedToday = [...todayAll].sort((a, b) => b.score - a.score);
  const bestToday = rankedToday[0];
  const allWindHoldToday = todayAll.length > 0 && todayAll.every((d) => d.isWindHold);
  const anyWindHoldToday = todayAll.some((d) => d.isWindHold);
  const bestHistory = bestToday ? computeSnowHistory(store[bestToday.resortId]) : { past24h: 0, past48h: 0 };
  const pill = document.getElementById("overall-status");

  todayBestResortId = bestToday ? bestToday.resortId : "pick";

  if (allWindHoldToday) {
    pill.className = "status-pill status-hold status-pill-btn";
    pill.textContent = "WIND HOLD (8A–4P)";
  } else if (bestToday && (bestToday.signalType === "go" || bestHistory.past24h >= 2.0)) {
    pill.className = "status-pill status-go status-pill-btn";
    pill.textContent = `POWDER TODAY: ${bestToday.resortName.toUpperCase()}`;
  } else if (bestToday && bestToday.signalType === "rain") {
    pill.className = "status-pill status-watch status-pill-btn";
    pill.textContent = `MIXED TODAY • ${bestToday.resortName.toUpperCase()}`;
  } else if (bestToday && anyWindHoldToday) {
    pill.className = "status-pill status-watch status-pill-btn";
    pill.textContent = `BEST SHELTER: ${bestToday.resortName.toUpperCase()}`;
  } else if (bestToday) {
    pill.className = "status-pill status-good status-pill-btn";
    pill.textContent = `BEST TODAY: ${bestToday.resortName.toUpperCase()} (${bestToday.score})`;
  }

  if (activeView === "pick") {
    renderPickOfWeekView();
  } else if (activeView !== "sources" && activeView !== "share") {
    renderSingleResortView(store[activeView]);
  }
}

function setSkiHourlyDay(offset) {
  skiHourlyDayOffset = offset === 1 ? 1 : 0;
  trackEvent("hourly_strip_toggled", { day_offset: skiHourlyDayOffset, focus: skiHourlyFocus, resort: activeView });
  const b0 = document.getElementById("hourly-day-0");
  const b1 = document.getElementById("hourly-day-1");
  if (b0) b0.classList.toggle("active", skiHourlyDayOffset === 0);
  if (b1) b1.classList.toggle("active", skiHourlyDayOffset === 1);
  if (activeView !== "pick" && activeView !== "sources" && store[activeView]) {
    renderSkiDayHourlyStrip(store[activeView], skiHourlyDayOffset);
  }
}

function setSkiHourlyFocus(focusBand) {
  skiHourlyFocus = focusBand === "base" ? "base" : "summit";
  savePreferences();
  trackEvent("hourly_strip_toggled", { day_offset: skiHourlyDayOffset, focus: skiHourlyFocus, resort: activeView });
  const bs = document.getElementById("hourly-focus-summit");
  const bb = document.getElementById("hourly-focus-base");
  if (bs) bs.classList.toggle("active", skiHourlyFocus === "summit");
  if (bb) bb.classList.toggle("active", skiHourlyFocus === "base");
  if (activeView !== "pick" && activeView !== "sources" && store[activeView]) {
    renderSkiDayHourlyStrip(store[activeView], skiHourlyDayOffset);
  }
}

// Classify hourly precipitation phase cleanly: "snow", "sleet" (freezing rain/mix), "rain", or "none"
function classifyHourlyPrecipPhase(tempF, snowIn, rainIn, precipIn, weatherCode) {
  const code = weatherCode != null ? Number(weatherCode) : null;
  const sn = snowIn || 0;
  const rn = rainIn || 0;
  const pr = precipIn || 0;
  const t = tempF != null ? Number(tempF) : 32;

  if (code != null && [56, 57, 66, 67, 68, 69, 79, 83, 84].includes(code)) return "sleet";
  if ((rn > 0 && sn > 0) || (rn > 0 && t <= 32)) return "sleet";
  if (code != null && [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code)) {
    return t <= 31 ? "sleet" : "rain";
  }
  if (rn > 0) return t <= 32 ? "sleet" : "rain";
  if (sn > 0 || (code != null && [71, 73, 75, 77, 85, 86].includes(code))) return "snow";
  if (pr > 0.005) return t <= 30 ? "snow" : t <= 32 ? "sleet" : "rain";
  return "none";
}

function renderSkiDayHourlyStrip(dataPack, dayOffset) {
  const stripEl = document.getElementById("ski-hourly-strip");
  const titleEl = document.getElementById("ski-hourly-title");
  if (!stripEl) return;

  const b0 = document.getElementById("hourly-day-0");
  const b1 = document.getElementById("hourly-day-1");
  if (b0) b0.classList.toggle("active", dayOffset === 0);
  if (b1) b1.classList.toggle("active", dayOffset === 1);

  const isBaseFocus = skiHourlyFocus === "base";
  const bs = document.getElementById("hourly-focus-summit");
  const bb = document.getElementById("hourly-focus-base");
  if (bs) bs.classList.toggle("active", !isBaseFocus);
  if (bb) bb.classList.toggle("active", isBaseFocus);

  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + dayOffset);
  const dateStr = getLocalDateStr(targetDate);
  const dayPretty = targetDate.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
  if (titleEl) {
    titleEl.textContent = `SKI-DAY HOURLY (8A–4P) • ${dayOffset === 0 ? "TODAY" : "TOMORROW"} (${dayPretty.toUpperCase()})`;
  }

  const sumPack = dataPack.elevData.summit;
  const basePack = dataPack.elevData.base;
  const sumH = (sumPack.rrfs && sumPack.rrfs.hourly && sumPack.rrfs.hourly.time.some((t) => t.startsWith(dateStr)))
    ? sumPack.rrfs.hourly : sumPack.gfs.hourly;
  const baseH = (basePack.rrfs && basePack.rrfs.hourly && basePack.rrfs.hourly.time.some((t) => t.startsWith(dateStr)))
    ? basePack.rrfs.hourly : basePack.gfs.hourly;
  const gfsSumH = sumPack.gfs.hourly;
  const gfsBaseH = basePack.gfs.hourly;

  const focusH = isBaseFocus ? baseH : sumH;
  const focusGfsH = isBaseFocus ? gfsBaseH : gfsSumH;

  const now = new Date();
  const isToday = dayOffset === 0;
  const curHr = now.getHours();

  const colsHtml = [];
  for (let hr = 8; hr <= 16; hr++) {
    const hrKey = `${dateStr}T${String(hr).padStart(2, "0")}:`;
    const sIdx = sumH.time ? sumH.time.findIndex((t) => t && t.startsWith(hrKey)) : -1;
    const bIdx = baseH.time ? baseH.time.findIndex((t) => t && t.startsWith(hrKey)) : -1;
    const fIdx = isBaseFocus ? bIdx : sIdx;
    const gIdx = focusGfsH.time ? focusGfsH.time.findIndex((t) => t && t.startsWith(hrKey)) : -1;

    if (fIdx < 0) continue;

    const sTemp = sIdx >= 0 ? sumH.temperature_2m[sIdx] : null;
    const bTemp = bIdx >= 0 ? baseH.temperature_2m[bIdx] : (sTemp != null ? sTemp + 8 : null);
    const fTemp = isBaseFocus ? bTemp : sTemp;

    const snow = (focusH.snowfall && focusH.snowfall[fIdx]) || 0;
    const rain = (focusH.rain && focusH.rain[fIdx]) || (gIdx >= 0 && focusGfsH.rain ? focusGfsH.rain[gIdx] : 0) || 0;
    const precip = (focusH.precipitation && focusH.precipitation[fIdx]) || (gIdx >= 0 && focusGfsH.precipitation ? focusGfsH.precipitation[gIdx] : 0) || 0;
    const wCode = focusH.weather_code ? focusH.weather_code[fIdx] : null;
    const clouds = (focusH.cloud_cover && focusH.cloud_cover[fIdx] != null) ? focusH.cloud_cover[fIdx] : (gIdx >= 0 && focusGfsH.cloud_cover ? focusGfsH.cloud_cover[gIdx] : null);
    const wind = Math.round((focusH.wind_speed_10m && focusH.wind_speed_10m[fIdx]) || 0);
    const gust = Math.round((focusH.wind_gusts_10m && focusH.wind_gusts_10m[fIdx]) || 0);
    const dirFrom = (focusH.wind_direction_10m && focusH.wind_direction_10m[fIdx] != null) ? focusH.wind_direction_10m[fIdx] : 270;
    const blowToDeg = Math.round((dirFrom + 180) % 360);

    const hrWx = classifyWeatherState({
      weather_code: wCode,
      temperature_2m: fTemp,
      precipitation: precip,
      rain,
      showers: 0,
      snowfall: snow,
      cloud_cover: clouds
    });
    const phase = classifyHourlyPrecipPhase(fTemp, snow, rain, precip, wCode);

    let precipHtml = `<div class="ski-hour-precip">&mdash;</div>`;
    if (phase === "snow") {
      const txt = snow >= 0.05 ? `${snow.toFixed(1)}"` : "FLUR";
      precipHtml = `<div class="ski-hour-precip is-snow">&#10052; ${txt}</div>`;
    } else if (phase === "sleet") {
      const txt = precip >= 0.02 ? `${precip.toFixed(2)}"` : "MIX";
      precipHtml = `<div class="ski-hour-precip is-mix">ICE ${txt}</div>`;
    } else if (phase === "rain") {
      const txt = (rain || precip) >= 0.02 ? `${(rain || precip).toFixed(2)}"` : "RAIN";
      precipHtml = `<div class="ski-hour-precip is-rain">&#128167; ${txt}</div>`;
    }

    let windClass = "";
    if (wind >= 35 || gust >= 45) windClass = "wind-hold";
    else if (wind >= 26 || gust >= 36) windClass = "wind-strong";
    else if (wind >= 18 || gust >= 26) windClass = "wind-breezy";

    const hrLabel = hr === 12 ? "12p" : hr < 12 ? `${hr}a` : `${hr - 12}p`;
    const isNow = isToday && curHr === hr;
    const primaryTempStr = isBaseFocus
      ? (bTemp != null ? Math.round(bTemp) + "°" : "—")
      : (sTemp != null ? Math.round(sTemp) + "°" : "—");
    const secondaryTempStr = isBaseFocus
      ? `Sum ${sTemp != null ? Math.round(sTemp) + "°" : "—"}`
      : `Base ${bTemp != null ? Math.round(bTemp) + "°" : "—"}`;

    colsHtml.push(`
      <div class="ski-hour-col${isNow ? " is-now" : ""}${isBaseFocus ? " is-base-focus" : ""}" title="${hrLabel} (${isBaseFocus ? "Base" : "Summit"} focus): Summit ${Math.round(sTemp)}°F / Base ${Math.round(bTemp)}°F • ${hrWx.label} • Wind ${degToCompass(dirFrom)} ${wind} mph (G ${gust})">
        <div class="ski-hour-time">${isNow ? "NOW" : hrLabel}</div>
        <div class="ski-hour-icon">
          <svg width="30" height="28" viewBox="-18 -18 36 36" style="overflow:visible;">${renderSkyIconSvg(hrWx, 0, 0, 0.84)}</svg>
        </div>
        <div class="ski-hour-temps">
          <span class="ski-hour-primary${isBaseFocus ? " is-base" : ""}">${primaryTempStr}</span>
          <span class="ski-hour-secondary${isBaseFocus ? " is-summit" : ""}">${secondaryTempStr}</span>
        </div>
        ${precipHtml}
        <div class="ski-hour-wind ${windClass}">
          <span class="wind-dir-arrow" style="transform:rotate(${blowToDeg}deg);">&#8593;</span>
          <span>${wind}</span>
        </div>
      </div>
    `);
  }

  stripEl.innerHTML = colsHtml.length
    ? colsHtml.join("")
    : `<div class="subtitle" style="padding:8px 0;">Hourly ski-day slots unavailable for this date.</div>`;
}

function renderSingleResortView(dataPack) {
  const resort = dataPack.resort;
  const days = computeResort5Day(dataPack);
  const today = days[0];
  const snowHist = computeSnowHistory(dataPack);

  document.getElementById("matrix-title").textContent = `${resort.name} — 5-Day Elevation & Snow-Line Matrix`;
  document.getElementById("th-base-col").textContent = `Base (${resort.elevations[2].feet.toLocaleString()}')`;
  document.getElementById("th-mid-col").textContent = `Mid (${resort.elevations[1].feet.toLocaleString()}')`;
  document.getElementById("th-sum-col").textContent = `Summit (${resort.elevations[0].feet.toLocaleString()}')`;

  renderMountainProfileOverlay(dataPack);

  // Populate collapsible Elevation Band Details cards (Summit / Mid / Base)
  document.getElementById("elevation-cards").innerHTML = resort.elevations.map((el) => {
    const pack = dataPack.elevData[el.id];
    const src = pack.rrfs || pack.gfs;
    const srcLabel = pack.rrfs ? "RRFS 3KM" : "GFS DEM";
    const cur = src.current || pack.gfs.current;

    const temp = Math.round(cur.temperature_2m);
    const feels = Math.round(windChill(cur.temperature_2m, cur.wind_speed_10m));
    const wind = Math.round(cur.wind_speed_10m);
    const gusts = Math.round(cur.wind_gusts_10m);
    const dirCompass = degToCompass(cur.wind_direction_10m);
    const rh = Math.round(cur.relative_humidity_2m);
    const next24Snow = computeNext24hSnow(src, pack.gfs);

    return `
      <div class="card" style="--card-accent:${el.accent}">
        <div class="card-header">
          <span class="elev-title">${el.name}</span>
          <span class="elev-badge">${el.feet.toLocaleString()} FT</span>
        </div>
        <div class="temp-row">
          <div class="big-temp" style="color:${temp <= 28 ? '#00e5ff' : temp <= 32 ? '#f1f5f9' : '#ff7b00'}">${temp}°F</div>
          <span class="model-chip">${srcLabel}</span>
        </div>
        <div class="subtitle">Feels ${feels}°F &bull; RH ${rh}%</div>
        <div class="metrics">
          <div>
            <div class="metric-label">Wind / Gust</div>
            <div class="metric-val">${dirCompass} ${wind} / ${gusts} mph</div>
          </div>
          <div>
            <div class="metric-label">Next 24h Snow</div>
            <div class="metric-val">${next24Snow.toFixed(1)}"</div>
          </div>
          <div>
            <div class="metric-label">Snowmaking</div>
            <div class="metric-val">${temp <= 27 ? '<span style="color:var(--mint)">PRIME</span>' : temp <= 30 ? '<span style="color:var(--gold)">MARGINAL</span>' : '<span style="color:var(--red)">OFF</span>'}</div>
          </div>
          <div>
            <div class="metric-label">Surface</div>
            <div class="metric-val">${temp <= 32 ? 'PACKED / DRY' : 'SOFT / WET'}</div>
          </div>
        </div>
      </div>`;
  }).join("");

  // Populate Overhauled Hero Current Conditions Card (Big Icon + Prominent Summit & Base + 8a-4p Hourly Strip)
  const curSum = (dataPack.elevData.summit.rrfs || dataPack.elevData.summit.gfs).current;
  const curMid = (dataPack.elevData.mid.rrfs || dataPack.elevData.mid.gfs).current;
  const curBase = (dataPack.elevData.base.rrfs || dataPack.elevData.base.gfs).current;
  const overrideWx = weatherFxOverride !== "auto" ? getPreviewWeatherState(weatherFxOverride) : null;
  const curWx = overrideWx || classifyWeatherState(curSum);

  const sumTempNow = Math.round(curSum.temperature_2m);
  const midTempNow = Math.round(curMid.temperature_2m);
  const baseTempNow = Math.round(curBase.temperature_2m);
  const sumFeelsNow = Math.round(windChill(curSum.temperature_2m, curSum.wind_speed_10m));
  const baseFeelsNow = Math.round(windChill(curBase.temperature_2m, curBase.wind_speed_10m));
  const sumWindNow = Math.round(curSum.wind_speed_10m);
  const sumGustNow = Math.round(curSum.wind_gusts_10m);
  const sumDirFrom = curSum.wind_direction_10m != null ? Math.round(curSum.wind_direction_10m) : 270;
  const sumWindDir = degToCompass(sumDirFrom);
  const sumBlowToDeg = (sumDirFrom + 180) % 360;

  const bannerEl = document.getElementById("mountain-status-banner");
  const liveBadge = document.getElementById("mountain-live-badge");
  const detail = document.getElementById("alert-detail");
  const p24El = document.getElementById("past-24h-snow");
  const p48El = document.getElementById("past-48h-snow");
  const todaySnowEl = document.getElementById("today-fcst-snow");
  const elevDrawerMeta = document.getElementById("elev-drawer-meta");

  let statusTag = "GOOD SKIING";
  let statusClass = "tag-cold";
  let borderCol = "var(--cyan)";

  if (today && today.isWindHold) {
    statusTag = "WIND HOLD (8A–4P)";
    statusClass = "tag-wind";
    borderCol = "var(--orange)";
  } else if (curWx.precipType === "snow" || (today && today.signalType === "go") || snowHist.past24h >= 2.0) {
    statusTag = curWx.precipType === "snow" ? curWx.label : "FRESH SNOW";
    statusClass = "tag-snow";
    borderCol = "var(--cyan)";
  } else if (curWx.precipType === "rain" || curWx.precipType === "sleet" || (today && today.signalType === "rain")) {
    statusTag = curWx.precipType !== "none" ? curWx.label : "WET / MIX";
    statusClass = "tag-rain";
    borderCol = "var(--red)";
  } else if (curWx.sky === "clear" || curWx.sky === "mostly_clear") {
    statusTag = sumTempNow <= 32 ? "BLUEBIRD & COLD" : "SUNNY / SPRING";
    statusClass = "tag-gold";
    borderCol = "var(--gold)";
  } else if (sumTempNow > 34) {
    statusTag = "MILD / SOFT";
    statusClass = "tag-wind";
    borderCol = "var(--gold)";
  }

  if (bannerEl) bannerEl.style.borderLeftColor = borderCol;
  if (liveBadge) {
    liveBadge.className = `tag ${statusClass}`;
    liveBadge.textContent = statusTag;
  }

  const setText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  setText("hero-resort-name", resort.name.toUpperCase());
  const condLabelEl = document.getElementById("hero-cond-label");
  if (condLabelEl) {
    const isDup = statusTag.toUpperCase() === curWx.label.toUpperCase();
    condLabelEl.textContent = isDup ? "" : curWx.label;
    condLabelEl.classList.toggle("hidden", isDup);
  }
  setText("hero-sum-label", `SUMMIT ${resort.elevations[0].feet.toLocaleString()}'`);
  setText("hero-base-label", `BASE ${resort.elevations[2].feet.toLocaleString()}'`);

  const sumTempEl = document.getElementById("hero-sum-temp");
  if (sumTempEl) {
    sumTempEl.textContent = `${sumTempNow}°F`;
    sumTempEl.style.color = "var(--cyan)";
  }
  const baseTempEl = document.getElementById("hero-base-temp");
  if (baseTempEl) {
    baseTempEl.textContent = `${baseTempNow}°F`;
    baseTempEl.style.color = "#ff9436";
  }

  setText("hero-sum-feels", `Feels ${sumFeelsNow}°F`);
  setText("hero-base-feels", `Feels ${baseFeelsNow}°F`);

  const iconBox = document.getElementById("hero-wx-icon");
  if (iconBox) {
    iconBox.innerHTML = `<svg width="46" height="46" viewBox="-21 -21 42 42">${renderSkyIconSvg(curWx, 0, 0, 1.08)}</svg>`;
  }

  const windDetailEl = document.getElementById("hero-wind-detail");
  if (windDetailEl) {
    windDetailEl.innerHTML = `Wind: <strong>${sumWindDir} ${sumWindNow} mph</strong> (G ${sumGustNow}) <span class="wind-dir-arrow" style="color:var(--cyan); transform:rotate(${sumBlowToDeg}deg);">&#8593;</span>`;
  }
  setText("hero-mid-detail", `Mid (${resort.elevations[1].feet.toLocaleString()}'): ${midTempNow}°F`);
  setText("hero-snowline-detail", today ? `Snow Line: ~${today.snowLineFt.toLocaleString()}'` : "Snow Line: —");

  if (today) {
    detail.textContent = `Today: Summit ${today.sMin}°–${today.sMax}°F • Base ${today.bMin}°–${today.bMax}°F • 8a–4p Wind: ${today.sWind} mph (G ${today.sGust})`;
  } else {
    detail.textContent = `Summit currently ${sumTempNow}°F with ${sumWindDir} ${sumWindNow} mph winds.`;
  }

  if (p24El) p24El.textContent = snowHist.hasHistory ? `${snowHist.past24h.toFixed(1)}"` : "—";
  if (p48El) p48El.textContent = snowHist.hasHistory ? `${snowHist.past48h.toFixed(1)}"` : "—";
  if (todaySnowEl) todaySnowEl.textContent = today ? `${today.sSnow.toFixed(1)}"` : "—";
  if (elevDrawerMeta) {
    elevDrawerMeta.textContent = `SUM ${sumTempNow}° • MID ${midTempNow}° • BASE ${baseTempNow}° • SNOWMAKING & RH`;
  }

  renderSkiDayHourlyStrip(dataPack, skiHourlyDayOffset);

  document.getElementById("forecast-tbody").innerHTML = days.map((d) => {
    const badgeStyle = d.sourceModel === "RRFS" ? `color:var(--cyan); border-color:var(--cyan);` : ``;
    let tagClass = "tag-cold";
    if (d.signalType === "go" || d.signalType === "watch") tagClass = "tag-snow";
    else if (d.signalType === "wind") tagClass = "tag-wind";
    else if (d.signalType === "rain") tagClass = "tag-rain";

    return `
      <tr>
        <td class="cell-day-header"><div style="white-space:nowrap;"><strong>${d.dayLabel}</strong><span class="model-chip" style="margin-left:6px; ${badgeStyle}">${d.sourceModel}</span></div><span class="tag mobile-inline-tag ${tagClass}">${d.signalText}</span></td>
        <td class="m-ord-3" data-label="Base (${resort.elevations[2].feet.toLocaleString()}')"><span style="white-space:nowrap;">${d.bMin}° / ${d.bMax}°F</span></td>
        <td class="m-ord-2" data-label="Mid (${resort.elevations[1].feet.toLocaleString()}')"><span style="white-space:nowrap;">${d.mMin}° / ${d.mMax}°F</span></td>
        <td class="m-ord-1" data-label="Summit (${resort.elevations[0].feet.toLocaleString()}')"><strong style="color:var(--cyan); white-space:nowrap;">${d.sMin}° / ${d.sMax}°F</strong></td>
        <td class="m-ord-5" data-label="Est. Snow Line">~${d.snowLineFt.toLocaleString()} ft</td>
        <td class="m-ord-4" data-label="Snow (Sum/Base)"><span style="white-space:nowrap;"><strong>${d.sSnow.toFixed(1)}"</strong> / ${d.bSnow.toFixed(1)}"</span></td>
        <td class="m-ord-6" data-label="Ski-Day Wind (8a–4p)"><span style="white-space:nowrap;">${d.sWind} mph <span style="color:var(--muted)">(G ${d.sGust})</span></span></td>
        <td class="cell-desktop-signal"><span class="tag ${tagClass}">${d.signalText}</span></td>
      </tr>`;
  }).join("");

  const container = document.getElementById("dual-nws-container");
  const metaEl = document.getElementById("dual-nws-meta");
  container.innerHTML = [dataPack.nwsSummit, dataPack.nwsBase].map((pt, idx) => {
    const titleColor = idx === 0 ? "var(--cyan)" : "var(--orange)";
    if (!pt || !pt.periods || !pt.periods.length) {
      return `
        <div class="nws-box">
          <div class="nws-box-header">
            <span class="nws-box-title" style="color:${titleColor}">${idx === 0 ? "Summit Grid" : "Base Grid"}</span>
            <span class="model-chip">OFFLINE</span>
          </div>
          <div class="subtitle">NWS api.weather.gov gridpoint temporarily unavailable.</div>
        </div>`;
    }
    const elevStr = pt.elevFt ? `${pt.elevFt.toLocaleString()} FT CELL` : "NDFD CELL";
    const itemsHtml = pt.periods.slice(0, 5).map((p) => {
      const pop = p.probabilityOfPrecipitation && p.probabilityOfPrecipitation.value != null
        ? ` &bull; Precip ${p.probabilityOfPrecipitation.value}%` : "";
      return `
        <div class="nws-period-item">
          <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:2px; flex-wrap:wrap;">
            <strong style="color:#fff;">${p.name}</strong>
            <span style="font-family:'JetBrains Mono',monospace; color:${titleColor}; font-weight:700;">
              ${p.temperature}°${p.temperatureUnit} &bull; ${p.windSpeed} ${p.windDirection}${pop}
            </span>
          </div>
          <div style="color:var(--muted); font-size:0.79rem;">${p.detailedForecast}</div>
        </div>`;
    }).join("");

    return `
      <div class="nws-box">
        <div class="nws-box-header">
          <span class="nws-box-title" style="color:${titleColor}">${pt.label}</span>
          <span class="model-chip">${pt.gridId} &bull; ${elevStr}</span>
        </div>
        ${itemsHtml}
      </div>`;
  }).join("");

  if (dataPack.nwsSummit && dataPack.nwsBase && dataPack.nwsSummit.elevFt && dataPack.nwsBase.elevFt) {
    metaEl.textContent = `CELLS: ${dataPack.nwsSummit.elevFt.toLocaleString()} FT VS. ${dataPack.nwsBase.elevFt.toLocaleString()} FT`;
  }

  if (document.getElementById("chart-drawer").open) {
    drawChart();
  }
}

function renderPickOfWeekView() {
  const cDays = computeResort5Day(store.cannon);
  const wDays = computeResort5Day(store.waterville);
  const bDays = computeResort5Day(store.bretton);

  const allEntries = [...cDays, ...wDays, ...bDays].sort((a, b) => b.score - a.score);
  const topPick = allEntries[0];

  const reasonParts = [];
  if (topPick.sSnow >= 1.5) {
    reasonParts.push(`projected ${topPick.sSnow.toFixed(1)}" of fresh snow at the summit (${topPick.bSnow.toFixed(1)}" at base)`);
  } else {
    reasonParts.push(`cold, dry snow-preservation temps (${topPick.sMin}°–${topPick.sMax}°F at summit)`);
  }
  if (topPick.sGust <= 25) reasonParts.push(`light ridge winds (gusts ${topPick.sGust} mph) keeping upper lifts spinning`);
  else if (topPick.sGust > 40) reasonParts.push(`watch upper-mountain wind gusts (${topPick.sGust} mph)`);
  else reasonParts.push(`manageable summit gusts (${topPick.sGust} mph)`);
  if (topPick.snowLineFt <= 2000) reasonParts.push(`all-mountain snow line down to ~${topPick.snowLineFt.toLocaleString()} ft`);

  document.getElementById("pick-winner-headline").innerHTML =
    `#1 Pick: <span>${topPick.resortName}</span> on <span>${topPick.dayLabel}</span>`;
  document.getElementById("pick-winner-desc").textContent =
    `Top 5-day telemetry score (${topPick.score}/100) driven by ${reasonParts.join(", ")}.`;

  document.getElementById("pick-winner-stats").innerHTML = `
    <div class="pick-stat-box">
      <div class="metric-label">Skiability Score</div>
      <div class="metric-val" style="color:var(--gold); font-size:1.15rem;">${topPick.score} / 100</div>
    </div>
    <div class="pick-stat-box">
      <div class="metric-label">Summit Snow / Temp</div>
      <div class="metric-val" style="color:var(--cyan); font-size:1.15rem;">${topPick.sSnow.toFixed(1)}" &bull; ${topPick.sMin}°/${topPick.sMax}°F</div>
    </div>
    <div class="pick-stat-box">
      <div class="metric-label">Est. Snow Line</div>
      <div class="metric-val" style="font-size:1.15rem;">~${topPick.snowLineFt.toLocaleString()} ft</div>
    </div>
    <div class="pick-stat-box">
      <div class="metric-label">Summit Wind / Gusts</div>
      <div class="metric-val" style="font-size:1.15rem;">${topPick.sWind} / ${topPick.sGust} mph</div>
    </div>`;

  document.getElementById("pick-ranking-tbody").innerHTML = allEntries.slice(0, 10).map((item, idx) => {
    const rankBadge = idx === 0
      ? `<span class="tag tag-gold">#1 PICK</span>`
      : `<span style="font-family:'JetBrains Mono',monospace; color:var(--muted);">#${idx + 1}</span>`;
    let tagClass = "tag-cold";
    if (item.signalType === "go" || item.signalType === "watch") tagClass = "tag-snow";
    else if (item.signalType === "wind") tagClass = "tag-wind";
    else if (item.signalType === "rain") tagClass = "tag-rain";

    return `
      <tr>
        <td class="cell-day-header"><div>${rankBadge}<span class="mobile-inline-meta"> <strong style="margin-left:4px;">${item.dayLabel}</strong> &bull; <strong style="color:var(--cyan)">${item.resortName}</strong></span></div><span class="tag mobile-inline-tag ${tagClass}">${item.signalText}</span></td>
        <td class="desktop-only-cell"><strong>${item.dayLabel}</strong></td>
        <td class="desktop-only-cell"><strong style="color:var(--cyan)">${item.resortName}</strong></td>
        <td data-label="Ski Score"><strong style="font-family:'JetBrains Mono',monospace; color:var(--gold);">${item.score}</strong>/100</td>
        <td data-label="Summit Temp">${item.sMin}° / ${item.sMax}°F</td>
        <td data-label="Snow (Sum/Base)"><strong>${item.sSnow.toFixed(1)}"</strong> / ${item.bSnow.toFixed(1)}"</td>
        <td data-label="Snow Line">~${item.snowLineFt.toLocaleString()} ft</td>
        <td data-label="Summit Gusts">${item.sGust} mph</td>
        <td class="cell-desktop-signal"><span class="tag ${tagClass}">${item.signalText}</span></td>
      </tr>`;
  }).join("");

  let h2hHtml = "";
  for (let i = 0; i < 5; i++) {
    const c = cDays[i], w = wDays[i], b = bDays[i];
    const best = [c, w, b].sort((x, y) => y.score - x.score)[0];
    const cellFmt = (d) => `<strong>${d.sSnow.toFixed(1)}"</strong> snow &bull; ${d.sMin}°/${d.sMax}°F <span style="color:var(--muted)">(G ${d.sGust})</span>`;

    h2hHtml += `
      <tr>
        <td class="cell-day-header"><strong>${c.dayLabel}</strong><span class="tag mobile-inline-tag tag-gold">BEST: ${best.resortName} (${best.score})</span></td>
        <td class="m-span-full" data-label="Cannon (4,080')">${cellFmt(c)}</td>
        <td class="m-span-full" data-label="Waterville (4,004')">${cellFmt(w)}</td>
        <td class="m-span-full" data-label="Bretton Wds (3,100')">${cellFmt(b)}</td>
        <td class="cell-desktop-signal"><span class="tag tag-gold">${best.resortName} (${best.score})</span></td>
      </tr>`;
  }
  document.getElementById("pick-h2h-tbody").innerHTML = h2hHtml;
}

function renderDataSourcesView() {
  const staticNws = window.STATIC_NWS_META || {};
  const rows = [
    {
      feed: "NWS Dual-Point Official Forecasts",
      provider: "NOAA / National Weather Service (GYX — Gray/Portland, ME)",
      res: "2.5-km NDFD Grid • 12-hr periods (5 deduplicated endpoints)",
      role: "Official narrative forecast, POP%, wind direction, and summit vs. base verification.",
      urls: [
        { label: `Cannon Summit ${staticNws.cannon?.summit?.gridId || ""}`, url: staticNws.cannon?.summit?.forecastUrl || "https://api.weather.gov/points/44.1566,-71.6988", ok: !!(store.cannon && store.cannon.nwsSummit) },
        { label: `Waterville ${staticNws.waterville?.summit?.gridId || ""}`, url: staticNws.waterville?.summit?.forecastUrl || "https://api.weather.gov/points/43.9658,-71.5292", ok: !!(store.waterville && store.waterville.nwsSummit) },
        { label: `Bretton Woods Summit ${staticNws.bretton?.summit?.gridId || ""}`, url: staticNws.bretton?.summit?.forecastUrl || "https://api.weather.gov/points/44.2428,-71.4703", ok: !!(store.bretton && store.bretton.nwsSummit) }
      ]
    },
    {
      feed: "NOAA RRFS CONUS (Rapid Refresh Forecast System)",
      provider: "NCEP / NOAA via Open-Meteo (1 batched 9-band request)",
      res: "3-km horizontal • Hourly • 0–72 Hours",
      role: "Short-range summit/mid/base temps, 10m wind vectors, sky/precip state, and snowfall.",
      urls: [
        { label: "Cannon Summit 4,080' (1244m) RRFS", url: "https://api.open-meteo.com/v1/gfs?latitude=44.1566&longitude=-71.6988&elevation=1244&models=ncep_rrfs_conus&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&forecast_days=2", ok: !!(store.cannon && store.cannon.elevData.summit.rrfs) },
        { label: "Waterville Summit 4,004' (1220m) RRFS", url: "https://api.open-meteo.com/v1/gfs?latitude=43.9658&longitude=-71.5292&elevation=1220&models=ncep_rrfs_conus&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&forecast_days=2", ok: !!(store.waterville && store.waterville.elevData.summit.rrfs) },
        { label: "Bretton Woods Summit 3,100' (945m) RRFS", url: "https://api.open-meteo.com/v1/gfs?latitude=44.2428&longitude=-71.4703&elevation=945&models=ncep_rrfs_conus&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&forecast_days=2", ok: !!(store.bretton && store.bretton.elevData.summit.rrfs) }
      ]
    },
    {
      feed: "NOAA GFS Seamless + Freezing Level",
      provider: "NCEP / NOAA Global Forecast System via Open-Meteo (1 batched request)",
      res: "Pressure-level downscaled • Days 1–5 (9 elevation bands)",
      role: "Extended 5-day elevation min/max temps, snowfall sums, and 0°C freezing level.",
      urls: [
        { label: "Cannon Summit 4,080' GFS JSON", url: "https://api.open-meteo.com/v1/gfs?latitude=44.1566&longitude=-71.6988&elevation=1244&models=gfs_seamless&hourly=temperature_2m,snowfall,freezing_level_height&daily=temperature_2m_max,temperature_2m_min,snowfall_sum&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&forecast_days=6", ok: !!(store.cannon && store.cannon.elevData.summit.gfs) }
      ]
    },
    {
      feed: "Copernicus GLO-90 24×24 DEM + Topo Map Tiles",
      provider: "Pre-baked Local DEM + OpenTopoMap (Primary) + USGS National Map (Fallback)",
      res: "576 elevation points/peak (0 API calls) + Zoom-13 Topo Tiles",
      role: "3D topographic terrain mesh & cached map drape for all 3 mountains.",
      urls: [
        { label: "Pre-baked DEM Bundle (assets/dem-data.js)", url: "./assets/dem-data.js", ok: !!(window.STATIC_DEM_DATA && window.STATIC_DEM_DATA.cannon && window.STATIC_DEM_DATA.waterville && window.STATIC_DEM_DATA.bretton) }
      ]
    }
  ];

  document.getElementById("sources-endpoint-tbody").innerHTML = rows.map((r) => {
    const linksHtml = r.urls.map((u) => {
      const statusTag = u.ok
        ? `<span class="tag tag-cold" style="margin-right:6px;">ACTIVE</span>`
        : `<span class="tag tag-wind" style="margin-right:6px;">PENDING</span>`;
      return `<div style="margin-bottom:6px;">${statusTag}<a class="endpoint-link" href="${u.url}" target="_blank" rel="noopener">${u.label} &#8599;</a></div>`;
    }).join("");

    return `
      <tr>
        <td><strong>${r.feed}</strong></td>
        <td style="color:var(--muted);">${r.provider}</td>
        <td style="font-family:'JetBrains Mono',monospace; font-size:0.78rem;">${r.res}</td>
        <td>${r.role}</td>
        <td>${linksHtml}</td>
      </tr>`;
  }).join("");
}

function setChartMetric(metric) {
  activeChartMetric = metric || "temp";
  chartHoverIndex = null;
  savePreferences();
  trackEvent("chart_metric_selected", { metric: activeChartMetric, resort: activeView });
  const sel = document.getElementById("chart-metric-select");
  if (sel && sel.value !== activeChartMetric) sel.value = activeChartMetric;
  drawChart();
}

// Accurate Wet-Bulb Temperature (°F) using Stull's formula when RH% is available,
// or dew-point approximation when only dew_point_2m is present.
function estimateWetBulbF(tempF, dewPointF, rhPct) {
  if (tempF == null) return null;
  if (rhPct != null && !isNaN(rhPct)) {
    const tC = (tempF - 32) * (5 / 9);
    const rh = Math.max(5, Math.min(100, Number(rhPct)));
    const twC = tC * Math.atan(0.151977 * Math.pow(rh + 8.313659, 0.5))
      + Math.atan(tC + rh)
      - Math.atan(rh - 1.676331)
      + 0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh)
      - 4.686035;
    return twC * (9 / 5) + 32;
  }
  if (dewPointF != null && !isNaN(dewPointF)) {
    return tempF - (tempF - dewPointF) / 3;
  }
  return tempF - 1.5;
}

function formatHourShort(isoStr) {
  const dt = new Date(isoStr);
  const hr = dt.getHours();
  const ampm = hr === 0 ? "12a" : hr < 12 ? `${hr}a` : hr === 12 ? "12p" : `${hr - 12}p`;
  return dt.toLocaleDateString([], { weekday: "short" }) + " " + ampm;
}

function initChartInteractionOnce() {
  const canvas = document.getElementById("tempChart");
  if (!canvas || canvas.dataset.interactiveBound) return;
  canvas.dataset.interactiveBound = "1";

  const updateHover = (clientX) => {
    if (!chartMetaCache) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const { padL, plotW, hours } = chartMetaCache;
    if (hours < 2 || plotW <= 0) return;
    const frac = Math.max(0, Math.min(1, (x - padL) / plotW));
    const idx = Math.round(frac * (hours - 1));
    if (idx !== chartHoverIndex) {
      chartHoverIndex = idx;
      drawChart();
    }
  };

  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" || e.buttons > 0) updateHover(e.clientX);
  });
  canvas.addEventListener("pointerdown", (e) => updateHover(e.clientX));
  canvas.addEventListener("pointerleave", () => {
    if (chartHoverIndex != null) {
      chartHoverIndex = null;
      drawChart();
    }
  });
}

function drawChart() {
  const resortKey = (activeView === "pick" || activeView === "sources") ? "cannon" : activeView;
  const dataPack = store[resortKey];
  if (!dataPack) return;

  initChartInteractionOnce();

  const resort = dataPack.resort;
  const canvas = document.getElementById("tempChart");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const W = rect.width;
  const H = rect.height;
  ctx.clearRect(0, 0, W, H);

  const sumPack = dataPack.elevData.summit;
  const midPack = dataPack.elevData.mid;
  const basePack = dataPack.elevData.base;
  const sumSrc = sumPack.rrfs || sumPack.gfs;
  const midSrc = midPack.rrfs || midPack.gfs;
  const baseSrc = basePack.rrfs || basePack.gfs;
  const modelTag = sumPack.rrfs ? "NOAA RRFS (3km)" : "NOAA GFS Seamless";

  const rawTimes = sumSrc.hourly.time || [];
  // Anchor 48-hour window to current hour when possible
  const nowMs = Date.now() - 30 * 60 * 1000;
  let startIdx = rawTimes.findIndex((t) => new Date(t).getTime() >= nowMs);
  if (startIdx < 0) startIdx = 0;
  if (rawTimes.length > 48) startIdx = Math.min(startIdx, rawTimes.length - 48);
  const hours = Math.min(48, rawTimes.length - startIdx);
  if (hours < 2) return;

  const sliceArr = (src, fallbackSrc, field) => {
    const primary = src && src.hourly && Array.isArray(src.hourly[field]) ? src.hourly[field] : null;
    const fb = fallbackSrc && fallbackSrc.hourly && Array.isArray(fallbackSrc.hourly[field]) ? fallbackSrc.hourly[field] : null;
    const arr = primary && primary.some((v) => v != null) ? primary : fb;
    if (!arr) return new Array(hours).fill(null);
    return arr.slice(startIdx, startIdx + hours);
  };

  const times = rawTimes.slice(startIdx, startIdx + hours);
  const sTemps = sliceArr(sumSrc, sumPack.gfs, "temperature_2m");
  const mTemps = sliceArr(midSrc, midPack.gfs, "temperature_2m");
  const bTemps = sliceArr(baseSrc, basePack.gfs, "temperature_2m");

  const isNarrow = W < 540;
  const padL = activeChartMetric === "snowline" ? 50 : 44;
  const padR = 14;
  const padT = isNarrow ? 34 : 26;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  chartMetaCache = { padL, plotW, hours };

  const xFor = (i) => padL + (i / (hours - 1)) * plotW;

  const subtitleEl = document.getElementById("chart-subtitle");
  const readoutEl = document.getElementById("chart-hover-readout");
  const metric = activeChartMetric;

  ctx.font = `${isNarrow ? 10 : 11}px 'JetBrains Mono', monospace`;

  function drawGridAndYAxis(minV, maxV, step, fmtTick) {
    const yFor = (v) => padT + ((maxV - v) / Math.max(1e-6, maxV - minV)) * plotH;
    ctx.strokeStyle = "#273759";
    ctx.lineWidth = 1;
    ctx.fillStyle = "#94a3b8";
    for (let v = minV; v <= maxV + step * 0.001; v += step) {
      const y = yFor(v);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(W - padR, y);
      ctx.stroke();
      ctx.fillText(fmtTick(v), 4, y + 4);
    }
    return yFor;
  }

  function drawXAxis() {
    const xStep = W < 460 ? 16 : isNarrow ? 12 : 8;
    ctx.fillStyle = "#94a3b8";
    for (let i = 0; i < hours; i += xStep) {
      const x = xFor(i);
      if (i === 0) {
        ctx.textAlign = "left";
        ctx.fillText(formatHourShort(times[i]), padL, H - 8);
      } else if (i + xStep >= hours && x > W - padR - 42) {
        ctx.textAlign = "right";
        ctx.fillText(formatHourShort(times[i]), W - padR, H - 8);
      } else {
        ctx.textAlign = "center";
        ctx.fillText(formatHourShort(times[i]), x, H - 8);
      }
    }
    ctx.textAlign = "left";
  }

  function drawRefLine(yFor, val, minV, maxV, color, label, dashed = true) {
    if (val < minV || val > maxV) return;
    const y = yFor(val);
    ctx.save();
    ctx.strokeStyle = color;
    if (dashed) ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(W - padR, y);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillText(label, padL + 6, Math.max(padT + 11, y - 5));
    ctx.restore();
  }

  function plotLine(arr, yFor, color, lineWidth = 2.4, fillAlpha = 0, dashed = false) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    let started = false;
    let firstX = padL, lastX = padL;
    arr.forEach((v, i) => {
      if (v == null || isNaN(v)) return;
      const x = xFor(i), y = yFor(v);
      if (!started) { ctx.moveTo(x, y); firstX = x; started = true; }
      else ctx.lineTo(x, y);
      lastX = x;
    });
    ctx.stroke();
    if (fillAlpha > 0 && started) {
      ctx.setLineDash([]);
      ctx.lineTo(lastX, padT + plotH);
      ctx.lineTo(firstX, padT + plotH);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.globalAlpha = fillAlpha;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLegend(items) {
    const gap = isNarrow ? 12 : 18;
    const widths = items.map((item) => 13 + ctx.measureText(item.label).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, items.length - 1);
    let lx = Math.max(padL, W - padR - totalW);
    items.forEach((item, idx) => {
      ctx.fillStyle = item.color;
      ctx.fillRect(lx, 6, 9, 9);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillText(item.label, lx + 13, 14);
      lx += widths[idx] + gap;
    });
  }

  function drawHoverCrosshair(yFor, dots) {
    if (chartHoverIndex == null || chartHoverIndex < 0 || chartHoverIndex >= hours) return;
    const hx = xFor(chartHoverIndex);
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(hx, padT);
    ctx.lineTo(hx, padT + plotH);
    ctx.stroke();
    ctx.setLineDash([]);
    dots.forEach(({ val, color }) => {
      if (val == null || isNaN(val)) return;
      const hy = yFor(val);
      ctx.beginPath();
      ctx.arc(hx, hy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "#07101f";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    ctx.restore();
  }

  const hi = chartHoverIndex;
  const hoverTimeLabel = hi != null ? formatHourShort(times[hi]) : null;

  // ---------------------------------------------------------------------------
  // MODE 1: VERTICAL TEMPERATURE PROFILE (°F)
  // ---------------------------------------------------------------------------
  if (metric === "temp") {
    const allVals = [...sTemps, ...mTemps, ...bTemps, 32].filter((v) => v != null);
    const minV = Math.floor((Math.min(...allVals) - 3) / 5) * 5;
    const maxV = Math.ceil((Math.max(...allVals) + 3) / 5) * 5;
    const step = (maxV - minV) > 35 ? 10 : 5;
    const yFor = drawGridAndYAxis(minV, maxV, step, (v) => `${Math.round(v)}°`);
    drawRefLine(yFor, 32, minV, maxV, "#ff3b5c", "32°F FREEZE LINE");
    drawXAxis();
    plotLine(bTemps, yFor, "#ff7b00");
    plotLine(mTemps, yFor, "#ff2a85");
    plotLine(sTemps, yFor, "#00e5ff");
    drawLegend([
      { label: `SUM ${resort.elevations[0].feet.toLocaleString()}'`, color: "#00e5ff" },
      { label: `MID ${resort.elevations[1].feet.toLocaleString()}'`, color: "#ff2a85" },
      { label: `BASE ${resort.elevations[2].feet.toLocaleString()}'`, color: "#ff7b00" }
    ]);
    if (hi != null) {
      drawHoverCrosshair(yFor, [
        { val: sTemps[hi], color: "#00e5ff" },
        { val: mTemps[hi], color: "#ff2a85" },
        { val: bTemps[hi], color: "#ff7b00" }
      ]);
      readoutEl.textContent = `${hoverTimeLabel} • Sum ${Math.round(sTemps[hi])}°F • Mid ${Math.round(mTemps[hi])}°F • Base ${Math.round(bTemps[hi])}°F`;
    } else {
      const sMin = Math.round(Math.min(...sTemps.filter((v) => v != null)));
      const sMax = Math.round(Math.max(...sTemps.filter((v) => v != null)));
      readoutEl.textContent = `48h Summit Range: ${sMin}°F – ${sMax}°F • Hover/tap to inspect`;
    }
    subtitleEl.textContent = `${resort.name} — ${modelTag} Temperature downscaled to ${resort.elevations[0].feet.toLocaleString()}', ${resort.elevations[1].feet.toLocaleString()}', and ${resort.elevations[2].feet.toLocaleString()}'`;
    return;
  }

  // ---------------------------------------------------------------------------
  // MODE 2: SNOWFALL RATE (in/hr bars) & CUMULATIVE 48H ACCUMULATION (in)
  // ---------------------------------------------------------------------------
  if (metric === "snow") {
    const sRate = sliceArr(sumSrc, sumPack.gfs, "snowfall").map((v) => v || 0);
    const bRate = sliceArr(baseSrc, basePack.gfs, "snowfall").map((v) => v || 0);
    const sCum = [];
    const bCum = [];
    let sAcc = 0, bAcc = 0;
    for (let i = 0; i < hours; i++) {
      sAcc += sRate[i];
      bAcc += bRate[i];
      sCum.push(sAcc);
      bCum.push(bAcc);
    }
    const maxCum = Math.max(1.5, Math.ceil((sAcc + 0.3) * 2) / 2);
    const maxRate = Math.max(0.4, Math.max(...sRate));
    const step = maxCum <= 3 ? 0.5 : maxCum <= 8 ? 1 : maxCum <= 16 ? 2 : 4;
    const yFor = drawGridAndYAxis(0, maxCum, step, (v) => `${v.toFixed(v % 1 ? 1 : 0)}"`);
    drawXAxis();

    // Hourly rate bars scaled neatly across the lower 60% of the chart
    const barW = Math.max(2, (plotW / hours) * 0.68);
    for (let i = 0; i < hours; i++) {
      if (sRate[i] <= 0) continue;
      const bh = (sRate[i] / maxRate) * (plotH * 0.52);
      const bx = xFor(i) - barW / 2;
      const by = padT + plotH - bh;
      ctx.fillStyle = hi === i ? "rgba(0, 245, 160, 0.72)" : "rgba(0, 229, 255, 0.28)";
      ctx.fillRect(bx, by, barW, bh);
      ctx.fillStyle = "#00e5ff";
      ctx.fillRect(bx, by, barW, 2);
    }

    plotLine(bCum, yFor, "#ff7b00", 2.0, 0, true);
    plotLine(sCum, yFor, "#00e5ff", 2.6, 0.14);
    drawLegend([
      { label: "SUM CUMUL", color: "#00e5ff" },
      { label: "BASE CUMUL", color: "#ff7b00" },
      { label: "HOURLY RATE", color: "#38bdf8" }
    ]);

    if (hi != null) {
      drawHoverCrosshair(yFor, [
        { val: sCum[hi], color: "#00e5ff" },
        { val: bCum[hi], color: "#ff7b00" }
      ]);
      readoutEl.textContent = `${hoverTimeLabel} • Rate ${sRate[hi].toFixed(2)}"/h • Cumul: ${sCum[hi].toFixed(1)}" Sum / ${bCum[hi].toFixed(1)}" Base`;
    } else {
      readoutEl.textContent = `48h Total: ${sAcc.toFixed(1)}" Summit / ${bAcc.toFixed(1)}" Base • Peak ${Math.max(...sRate).toFixed(2)}"/hr`;
    }
    subtitleEl.textContent = `${resort.name} — ${modelTag} Hourly Summit Snowfall Bars + Running 48-Hour Accumulation Curves`;
    return;
  }

  // ---------------------------------------------------------------------------
  // MODE 2B: PRECIPITATION TYPE (SNOW / FREEZING RAIN-MIX / RAIN)
  // ---------------------------------------------------------------------------
  if (metric === "precip") {
    const sSnow = sliceArr(sumSrc, sumPack.gfs, "snowfall").map((v) => v || 0);
    const sRain = sliceArr(sumSrc, sumPack.gfs, "rain").map((v) => v || 0);
    const sPrecip = sliceArr(sumSrc, sumPack.gfs, "precipitation").map((v) => v || 0);
    const sCode = sliceArr(sumSrc, sumPack.gfs, "weather_code");
    const bRain = sliceArr(baseSrc, basePack.gfs, "rain").map((v) => v || 0);
    const bPrecip = sliceArr(baseSrc, basePack.gfs, "precipitation").map((v) => v || 0);
    const bCode = sliceArr(baseSrc, basePack.gfs, "weather_code");
    const bSnow = sliceArr(baseSrc, basePack.gfs, "snowfall").map((v) => v || 0);

    // Liquid-equivalent hourly precip rate (inches/hr) + phase classification
    const liqRates = times.map((_, i) => Math.max(sPrecip[i], sRain[i], sSnow[i] * 0.1));
    const phases = times.map((_, i) => classifyHourlyPrecipPhase(sTemps[i], sSnow[i], sRain[i], sPrecip[i], sCode[i]));
    const basePhases = times.map((_, i) => classifyHourlyPrecipPhase(bTemps[i], bSnow[i], bRain[i], bPrecip[i], bCode[i]));

    const cumLiq = [];
    let accLiq = 0;
    let snowHrs = 0, mixHrs = 0, rainHrs = 0;
    for (let i = 0; i < hours; i++) {
      accLiq += liqRates[i];
      cumLiq.push(accLiq);
      if (liqRates[i] > 0.002 || phases[i] !== "none") {
        if (phases[i] === "snow") snowHrs++;
        else if (phases[i] === "sleet") mixHrs++;
        else if (phases[i] === "rain") rainHrs++;
      }
    }

    const maxRate = Math.max(0.20, Math.ceil((Math.max(...liqRates) + 0.04) * 10) / 10);
    const step = maxRate <= 0.25 ? 0.05 : maxRate <= 0.6 ? 0.1 : 0.2;
    const yFor = drawGridAndYAxis(0, maxRate, step, (v) => `${v.toFixed(2)}"`);
    drawXAxis();

    const barW = Math.max(3, (plotW / hours) * 0.72);
    for (let i = 0; i < hours; i++) {
      const rate = liqRates[i];
      if (rate <= 0.001 && phases[i] === "none") continue;
      const drawRate = Math.max(rate, maxRate * 0.05);
      const yTop = yFor(drawRate);
      const bh = Math.max(3, padT + plotH - yTop);
      const bx = xFor(i) - barW / 2;

      const phaseCol = phases[i] === "rain" ? "#ff3b5c"
        : phases[i] === "sleet" ? "#ff7b00"
          : "#00e5ff";

      ctx.fillStyle = phaseCol;
      ctx.globalAlpha = hi === i ? 0.95 : 0.65;
      ctx.fillRect(bx, yTop, barW, bh);
      ctx.globalAlpha = 1;
      ctx.fillRect(bx, yTop, barW, 2.5);

      // Show subtle orange/red diamond near top if Base is raining or freezing-raining while Summit is snowing!
      if (phases[i] === "snow" && (basePhases[i] === "rain" || basePhases[i] === "sleet")) {
        ctx.fillStyle = basePhases[i] === "rain" ? "#ff3b5c" : "#ff7b00";
        ctx.beginPath();
        ctx.arc(xFor(i), padT + 8, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle scaled cumulative liquid line (0..accLiq mapped onto 0..maxRate*0.85 for visual trend)
    if (accLiq > 0.01) {
      const scaledCum = cumLiq.map((v) => (v / accLiq) * (maxRate * 0.82));
      plotLine(scaledCum, yFor, "#e2e8f0", 1.8, 0, true);
    }

    drawLegend([
      { label: "SNOW", color: "#00e5ff" },
      { label: "MIX/ICE", color: "#ff7b00" },
      { label: "RAIN", color: "#ff3b5c" }
    ]);

    if (hi != null) {
      drawHoverCrosshair(yFor, [{ val: liqRates[hi], color: phases[hi] === "rain" ? "#ff3b5c" : phases[hi] === "sleet" ? "#ff7b00" : "#00e5ff" }]);
      const phLabel = phases[hi] === "snow" ? `SNOW (${sSnow[hi].toFixed(2)}"/h)`
        : phases[hi] === "sleet" ? `FREEZING RAIN / MIX (${liqRates[hi].toFixed(2)}"/h)`
          : phases[hi] === "rain" ? `RAIN (${liqRates[hi].toFixed(2)}"/h)`
            : "DRY";
      const baseWarn = (phases[hi] === "snow" && basePhases[hi] !== "snow" && basePhases[hi] !== "none")
        ? ` • Base: ${basePhases[hi].toUpperCase()}` : "";
      readoutEl.textContent = `${hoverTimeLabel} • ${phLabel} • Sum ${Math.round(sTemps[hi])}° / Base ${Math.round(bTemps[hi])}°F${baseWarn}`;
    } else {
      readoutEl.textContent = `48h Liquid: ${accLiq.toFixed(2)}" • Snow: ${snowHrs}h • Mix/Ice: ${mixHrs}h • Rain: ${rainHrs}h`;
    }
    subtitleEl.textContent = `${resort.name} — ${modelTag} Hourly Precip Rate (in/hr liq) by Phase • Dashed white line = Cumulative Trend`;
    return;
  }

  // ---------------------------------------------------------------------------
  // MODE 3: SUMMIT WIND & GUSTS (LIFT-HOLD WATCH)
  // ---------------------------------------------------------------------------
  if (metric === "wind") {
    const sWind = sliceArr(sumSrc, sumPack.gfs, "wind_speed_10m").map((v) => v || 0);
    const sGust = sliceArr(sumSrc, sumPack.gfs, "wind_gusts_10m").map((v) => v || 0);
    const bWind = sliceArr(baseSrc, basePack.gfs, "wind_speed_10m").map((v) => v || 0);
    const sDir = sliceArr(sumSrc, sumPack.gfs, "wind_direction_10m");
    const holdTh = parseFloat(document.getElementById("th-gust").value) || 40;

    const peakVal = Math.max(...sGust, ...sWind, holdTh + 8, 35);
    const maxV = Math.ceil((peakVal + 4) / 10) * 10;
    const step = maxV > 60 ? 20 : 10;
    const yFor = drawGridAndYAxis(0, maxV, step, (v) => `${Math.round(v)}`);

    // Shaded wind-hold danger zone above threshold
    const yHold = yFor(holdTh);
    ctx.fillStyle = "rgba(255, 59, 92, 0.10)";
    ctx.fillRect(padL, padT, plotW, Math.max(0, yHold - padT));

    drawRefLine(yFor, holdTh, 0, maxV, "#ff3b5c", `WIND HOLD (${holdTh} MPH)`);
    drawXAxis();
    plotLine(bWind, yFor, "#00f5a0", 2.0);
    plotLine(sWind, yFor, "#ffd166", 2.2);
    plotLine(sGust, yFor, "#ff2a85", 2.5, 0.12);
    drawLegend([
      { label: "SUM GUSTS", color: "#ff2a85" },
      { label: "SUM WIND", color: "#ffd166" },
      { label: "BASE WIND", color: "#00f5a0" }
    ]);

    if (hi != null) {
      drawHoverCrosshair(yFor, [
        { val: sGust[hi], color: "#ff2a85" },
        { val: sWind[hi], color: "#ffd166" },
        { val: bWind[hi], color: "#00f5a0" }
      ]);
      readoutEl.textContent = `${hoverTimeLabel} • ${degToCompass(sDir[hi])} Sum ${Math.round(sWind[hi])} (G ${Math.round(sGust[hi])}) mph • Base ${Math.round(bWind[hi])} mph`;
    } else {
      const holdHrs = sGust.filter((g) => g > holdTh).length;
      readoutEl.textContent = `Peak Summit Gust: ${Math.round(Math.max(...sGust))} mph • Hours >${holdTh} mph: ${holdHrs}h`;
    }
    subtitleEl.textContent = `${resort.name} — ${modelTag} Summit Gusts, Sustained Ridge Wind & Base Wind vs. Lift-Hold Trigger`;
    return;
  }

  // ---------------------------------------------------------------------------
  // MODE 4: SNOW LINE VS. MOUNTAIN ELEVATION (FT)
  // ---------------------------------------------------------------------------
  if (metric === "snowline") {
    const flRaw = sliceArr(sumSrc, sumPack.gfs, "freezing_level_height");
    const baseElev = resort.elevations[2].feet;
    const midElev = resort.elevations[1].feet;
    const sumElev = resort.elevations[0].feet;

    const snowLines = times.map((_, i) => {
      const flFt = flRaw[i] != null ? mToFt(flRaw[i]) : null;
      return estimateSnowLineFt(baseElev, bTemps[i] ?? 32, sTemps[i] ?? 26, flFt);
    });

    const maxV = Math.max(5000, Math.ceil((Math.max(...snowLines, sumElev) + 400) / 1000) * 1000);
    const minV = 0;
    const step = maxV > 7000 ? 2000 : 1000;
    const yFor = drawGridAndYAxis(minV, maxV, step, (v) => `${(v / 1000).toFixed(v % 1000 ? 1 : 0)}k'`);

    // Subtle shaded band showing the skiable vertical (Base -> Summit)
    const ySum = yFor(sumElev);
    const yBase = yFor(baseElev);
    ctx.fillStyle = "rgba(0, 229, 255, 0.07)";
    ctx.fillRect(padL, ySum, plotW, Math.max(0, yBase - ySum));

    drawRefLine(yFor, sumElev, minV, maxV, "#00e5ff", `SUMMIT ${sumElev.toLocaleString()}'`);
    drawRefLine(yFor, midElev, minV, maxV, "#ff2a85", `MID ${midElev.toLocaleString()}'`);
    drawRefLine(yFor, baseElev, minV, maxV, "#ff7b00", `BASE ${baseElev.toLocaleString()}'`);
    drawXAxis();
    plotLine(snowLines, yFor, "#ffd166", 2.7, 0.10);
    drawLegend([
      { label: "SNOW LINE", color: "#ffd166" },
      { label: "SUMMIT", color: "#00e5ff" },
      { label: "BASE", color: "#ff7b00" }
    ]);

    if (hi != null) {
      drawHoverCrosshair(yFor, [{ val: snowLines[hi], color: "#ffd166" }]);
      const sl = snowLines[hi];
      const zone = sl <= baseElev ? "ALL-MTN SNOW" : sl <= midElev ? "MID & UP SNOW" : sl <= sumElev ? "SUMMIT ONLY" : "ABOVE SUMMIT";
      readoutEl.textContent = `${hoverTimeLabel} • Snow Line ~${sl.toLocaleString()} ft (${zone})`;
    } else {
      const allMtnHrs = snowLines.filter((sl) => sl <= baseElev).length;
      readoutEl.textContent = `Range: ${Math.min(...snowLines).toLocaleString()}'–${Math.max(...snowLines).toLocaleString()}' • All-Mtn Snow: ${allMtnHrs}/48h`;
    }
    subtitleEl.textContent = `${resort.name} — Wet-Bulb Snow Line Elevation (ft) vs. Skiable Vertical Band (${baseElev.toLocaleString()}' – ${sumElev.toLocaleString()}')`;
    return;
  }

  // ---------------------------------------------------------------------------
  // MODE 5: WIND CHILL / "FEELS LIKE" (°F)
  // ---------------------------------------------------------------------------
  if (metric === "windchill") {
    const sWind = sliceArr(sumSrc, sumPack.gfs, "wind_speed_10m");
    const mWind = sliceArr(midSrc, midPack.gfs, "wind_speed_10m");
    const bWind = sliceArr(baseSrc, basePack.gfs, "wind_speed_10m");

    const sWC = sTemps.map((t, i) => (t != null ? windChill(t, sWind[i] || 0) : null));
    const mWC = mTemps.map((t, i) => (t != null ? windChill(t, mWind[i] || 0) : null));
    const bWC = bTemps.map((t, i) => (t != null ? windChill(t, bWind[i] || 0) : null));

    const allVals = [...sWC, ...mWC, ...bWC, 0].filter((v) => v != null);
    const minV = Math.floor((Math.min(...allVals) - 4) / 5) * 5;
    const maxV = Math.ceil((Math.max(...allVals, 32) + 3) / 5) * 5;
    const step = (maxV - minV) > 40 ? 10 : 5;
    const yFor = drawGridAndYAxis(minV, maxV, step, (v) => `${Math.round(v)}°`);
    drawRefLine(yFor, 32, minV, maxV, "rgba(148,163,184,0.65)", "32°F FREEZING");
    drawRefLine(yFor, 0, minV, maxV, "#ff3b5c", "0°F EXTREME COLD");
    drawXAxis();
    plotLine(bWC, yFor, "#ff7b00");
    plotLine(mWC, yFor, "#ff2a85");
    plotLine(sWC, yFor, "#00e5ff");
    drawLegend([
      { label: "SUM FEELS", color: "#00e5ff" },
      { label: "MID FEELS", color: "#ff2a85" },
      { label: "BASE FEELS", color: "#ff7b00" }
    ]);

    if (hi != null) {
      drawHoverCrosshair(yFor, [
        { val: sWC[hi], color: "#00e5ff" },
        { val: mWC[hi], color: "#ff2a85" },
        { val: bWC[hi], color: "#ff7b00" }
      ]);
      readoutEl.textContent = `${hoverTimeLabel} • Feels Like: Sum ${Math.round(sWC[hi])}°F • Mid ${Math.round(mWC[hi])}°F • Base ${Math.round(bWC[hi])}°F`;
    } else {
      const coldest = Math.round(Math.min(...sWC.filter((v) => v != null)));
      readoutEl.textContent = `Coldest 48h Summit Wind Chill: ${coldest}°F • Dress for ridge winds`;
    }
    subtitleEl.textContent = `${resort.name} — ${modelTag} Apparent Wind Chill Across Summit, Mid-Mountain & Base`;
    return;
  }

  // ---------------------------------------------------------------------------
  // MODE 6: SNOWMAKING WET-BULB WINDOW (°F)
  // ---------------------------------------------------------------------------
  if (metric === "wetbulb") {
    const sDew = sliceArr(sumSrc, sumPack.gfs, "dew_point_2m");
    const mDew = sliceArr(midSrc, midPack.gfs, "dew_point_2m");
    const bDew = sliceArr(baseSrc, basePack.gfs, "dew_point_2m");
    const sRh = sliceArr(sumSrc, sumPack.gfs, "relative_humidity_2m");
    const mRh = sliceArr(midSrc, midPack.gfs, "relative_humidity_2m");
    const bRh = sliceArr(baseSrc, basePack.gfs, "relative_humidity_2m");

    const sWB = sTemps.map((t, i) => estimateWetBulbF(t, sDew[i], sRh[i]));
    const mWB = mTemps.map((t, i) => estimateWetBulbF(t, mDew[i], mRh[i]));
    const bWB = bTemps.map((t, i) => estimateWetBulbF(t, bDew[i], bRh[i]));

    const allVals = [...sWB, ...mWB, ...bWB, 28, 32].filter((v) => v != null);
    const minV = Math.floor((Math.min(...allVals) - 3) / 5) * 5;
    const maxV = Math.ceil((Math.max(...allVals) + 3) / 5) * 5;
    const step = (maxV - minV) > 35 ? 10 : 5;
    const yFor = drawGridAndYAxis(minV, maxV, step, (v) => `${Math.round(v)}°`);

    // Shaded prime snowmaking zone (<= 28°F wet-bulb)
    const y28 = Math.max(padT, Math.min(padT + plotH, yFor(28)));
    ctx.fillStyle = "rgba(0, 245, 160, 0.09)";
    ctx.fillRect(padL, y28, plotW, Math.max(0, padT + plotH - y28));

    drawRefLine(yFor, 28, minV, maxV, "#00f5a0", "28°F PRIME SNOWMAKING");
    drawRefLine(yFor, 30, minV, maxV, "#ffd166", "30°F MARGINAL");
    drawXAxis();
    plotLine(bWB, yFor, "#ff7b00");
    plotLine(mWB, yFor, "#ff2a85");
    plotLine(sWB, yFor, "#00e5ff");
    drawLegend([
      { label: "SUM WET-BULB", color: "#00e5ff" },
      { label: "MID WET-BULB", color: "#ff2a85" },
      { label: "BASE WET-BULB", color: "#ff7b00" }
    ]);

    if (hi != null) {
      drawHoverCrosshair(yFor, [
        { val: sWB[hi], color: "#00e5ff" },
        { val: mWB[hi], color: "#ff2a85" },
        { val: bWB[hi], color: "#ff7b00" }
      ]);
      const baseStatus = bWB[hi] <= 28 ? "PRIME" : bWB[hi] <= 30 ? "MARGINAL" : "OFF";
      readoutEl.textContent = `${hoverTimeLabel} • Wet-Bulb: Sum ${Math.round(sWB[hi])}°F • Base ${Math.round(bWB[hi])}°F (${baseStatus})`;
    } else {
      const basePrime = bWB.filter((v) => v != null && v <= 28).length;
      const sumPrime = sWB.filter((v) => v != null && v <= 28).length;
      readoutEl.textContent = `Prime Snowmaking (≤28° WB): ${sumPrime}/48h Summit • ${basePrime}/48h Base`;
    }
    subtitleEl.textContent = `${resort.name} — True Wet-Bulb Temperature (Temp + Dew Point / Humidity) for Snowgun Efficiency`;
    return;
  }

  // ---------------------------------------------------------------------------
  // MODE 7: BLUEBIRD SKY, CLOUD COVER % & RAIN/MIX RISK
  // ---------------------------------------------------------------------------
  const clouds = sliceArr(sumSrc, sumPack.gfs, "cloud_cover");
  const snowArr = sliceArr(sumSrc, sumPack.gfs, "snowfall").map((v) => v || 0);
  const rainArr = sliceArr(sumSrc, sumPack.gfs, "rain").map((v) => v || 0);
  const precipArr = sliceArr(sumSrc, sumPack.gfs, "precipitation").map((v) => v || 0);
  const visArr = sliceArr(sumSrc, sumPack.gfs, "visibility");
  const hasClouds = clouds.some((v) => v != null);

  const cloudVals = hasClouds
    ? clouds.map((v) => (v != null ? v : 50))
    : snowArr.map((sn, i) => (sn > 0 || precipArr[i] > 0 ? 95 : 40));

  const yFor = drawGridAndYAxis(0, 100, 25, (v) => `${Math.round(v)}%`);

  // Shaded Golden Bluebird Zone (<= 25% cloud cover)
  const yBlue = yFor(25);
  ctx.fillStyle = "rgba(255, 209, 102, 0.11)";
  ctx.fillRect(padL, yBlue, plotW, Math.max(0, padT + plotH - yBlue));
  drawRefLine(yFor, 25, 0, 100, "#ffd166", "BLUEBIRD WINDOW (<25% CLOUDS)");
  drawXAxis();

  plotLine(cloudVals, yFor, "#7dd3fc", 2.4, 0.18);

  // Overlay snow (cyan) and rain/mix (red/orange) hourly indicator pills along bottom axis
  const tickW = Math.max(3, (plotW / hours) * 0.72);
  let snowHrs = 0, rainMixHrs = 0;
  for (let i = 0; i < hours; i++) {
    const isRain = rainArr[i] > 0 || (precipArr[i] > 0.005 && (sTemps[i] ?? 28) > 32);
    const isSnow = snowArr[i] > 0;
    if (isRain) {
      rainMixHrs++;
      ctx.fillStyle = isSnow ? "#ff7b00" : "#ff3b5c";
      ctx.fillRect(xFor(i) - tickW / 2, padT + plotH - 9, tickW, 9);
    } else if (isSnow) {
      snowHrs++;
      ctx.fillStyle = "#00e5ff";
      ctx.fillRect(xFor(i) - tickW / 2, padT + plotH - 7, tickW, 7);
    }
  }

  drawLegend([
    { label: "CLOUDS %", color: "#7dd3fc" },
    { label: "SNOW HR", color: "#00e5ff" },
    { label: "RAIN/MIX", color: "#ff3b5c" }
  ]);

  if (hi != null) {
    drawHoverCrosshair(yFor, [{ val: cloudVals[hi], color: "#7dd3fc" }]);
    const visMi = visArr[hi] != null ? ` • Vis ${(visArr[hi] / 1609.34).toFixed(1)} mi` : "";
    const pNote = rainArr[hi] > 0 ? " • RAIN/MIX" : snowArr[hi] > 0 ? ` • SNOW ${snowArr[hi].toFixed(2)}"/h` : cloudVals[hi] <= 25 ? " • BLUEBIRD" : "";
    readoutEl.textContent = `${hoverTimeLabel} • Clouds ${Math.round(cloudVals[hi])}%${visMi}${pNote}`;
  } else {
    const blueHrs = cloudVals.filter((c) => c <= 25).length;
    readoutEl.textContent = `Bluebird (<25%): ${blueHrs}h • Snow: ${snowHrs}h • Rain/Mix: ${rainMixHrs}h${hasClouds ? "" : " (Refresh for live cloud %)"}`;
  }
  subtitleEl.textContent = `${resort.name} — ${modelTag} Summit Cloud Cover %, Bluebird Windows & Hourly Snow vs. Rain/Mix Markers`;
}

window.addEventListener("resize", () => {
  if (document.getElementById("chart-drawer").open) drawChart();
});

// =============================================================================
// PWA SERVICE WORKER & UNIFIED iPHONE / ANDROID INSTALL APP BUTTON
// =============================================================================
let deferredInstallPrompt = null;

function isRunningStandalone() {
  return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
    || window.navigator.standalone === true;
}

function getMobilePlatformInfo() {
  const ua = navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isSafari = isIOS && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return { isIOS, isAndroid, isSafari };
}

function updateInstallButtonVisibility() {
  const installBtn = document.getElementById("install-pwa-btn");
  if (!installBtn) return;

  // Auto-hide once installed & running as a standalone app, or when testing raw file://
  if (isRunningStandalone() || window.location.protocol === "file:") {
    installBtn.classList.add("hidden");
    return;
  }

  const { isIOS, isAndroid } = getMobilePlatformInfo();
  if (deferredInstallPrompt || isIOS || isAndroid) {
    installBtn.classList.remove("hidden");
  }
}

function openInstallModal() {
  const modal = document.getElementById("install-modal");
  const body = document.getElementById("install-modal-body");
  if (!modal || !body) return;

  const { isIOS, isSafari } = getMobilePlatformInfo();
  const shareSvg = `<span class="install-inline-icon" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg></span>`;

  if (isIOS) {
    body.innerHTML = `
      <ol class="install-step-list">
        <li class="install-step-item">
          <span class="install-step-num">1</span>
          <div>${isSafari ? "Tap the <strong>Share</strong> icon" : "Open this page in <strong>Safari</strong> (or tap the <strong>Share</strong> icon)"} ${shareSvg} in your browser toolbar.</div>
        </li>
        <li class="install-step-item">
          <span class="install-step-num">2</span>
          <div>Scroll down and tap <strong>Add to Home Screen</strong>.</div>
        </li>
        <li class="install-step-item">
          <span class="install-step-num">3</span>
          <div>Tap <strong>Add</strong> in the top right — Powder Hotline now launches full-screen like a native iPhone app!</div>
        </li>
      </ol>
      <div class="install-modal-note">Once launched from your Home Screen, this Install button disappears automatically.</div>
    `;
  } else {
    body.innerHTML = `
      <ol class="install-step-list">
        <li class="install-step-item">
          <span class="install-step-num">1</span>
          <div>Make sure you're viewing this link in <strong>Chrome</strong> (if opened from a text message, tap <strong>&vellip; &rarr; Open in Chrome</strong> first).</div>
        </li>
        <li class="install-step-item">
          <span class="install-step-num">2</span>
          <div>Tap the Chrome menu (<strong>&vellip;</strong>) in the top right and select <strong>Add to Home screen</strong> (or <strong>Install app</strong>).</div>
        </li>
        <li class="install-step-item">
          <span class="install-step-num">3</span>
          <div>Tap <strong>Install</strong> to add the full-screen Powder Hotline app icon to your Home Screen.</div>
        </li>
      </ol>
      <div class="install-modal-note">Once installed, this button hides automatically whenever you launch from your Home Screen.</div>
    `;
  }

  modal.classList.remove("hidden");
}

function closeInstallModal() {
  const modal = document.getElementById("install-modal");
  if (modal) modal.classList.add("hidden");
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeInstallModal();
});

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  updateInstallButtonVisibility();
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  trackEvent("pwa_installed", getMobilePlatformInfo());
  updateInstallButtonVisibility();
});

async function triggerPwaInstall() {
  trackEvent("pwa_install_clicked", { has_native_prompt: !!deferredInstallPrompt, ...getMobilePlatformInfo() });
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    try {
      const choice = await deferredInstallPrompt.userChoice;
      if (choice && choice.outcome === "accepted") {
        deferredInstallPrompt = null;
        updateInstallButtonVisibility();
        return;
      }
    } catch (_) {}
    deferredInstallPrompt = null;
    return;
  }
  openInstallModal();
}

updateInstallButtonVisibility();

if ("serviceWorker" in navigator && (window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

// =============================================================================
// PRIVACY-FRIENDLY POSTHOG ANALYTICS (LIVE GITHUB PAGES ONLY — SKIPPED LOCALLY)
// =============================================================================
const POSTHOG_KEY = "phc_yFnHuRS2AD6NydAHvTKY5WFL3a7ayb8UUri6izvcwX3u";
const POSTHOG_API_HOST = "https://us.i.posthog.com";
const POSTHOG_CDN_SRC = "https://us-assets.i.posthog.com/static/array.js";
let analyticsReady = false;
const analyticsQueue = [];

function trackEvent(eventName, props = {}) {
  try {
    if (analyticsReady && window.posthog && typeof window.posthog.capture === "function") {
      window.posthog.capture(eventName, props);
    } else if (analyticsQueue.length < 25) {
      analyticsQueue.push([eventName, props]);
    }
  } catch (_) {}
}

function initAnalytics() {
  const isHostedLive = window.location.hostname === "doowrah-sys.github.io";
  let forceAnalytics = false;
  try { forceAnalytics = new URLSearchParams(window.location.search).get("analytics") === "1"; } catch (_) {}
  if (!isHostedLive && !forceAnalytics) return;

  const s = document.createElement("script");
  s.async = true;
  s.src = POSTHOG_CDN_SRC;
  s.onload = () => {
    if (!window.posthog || typeof window.posthog.init !== "function") return;
    window.posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_API_HOST,
      person_profiles: "identified_only",
      disable_session_recording: true
    });
    const plat = getMobilePlatformInfo();
    window.posthog.register({
      app_mode: isRunningStandalone() ? "pwa" : "browser",
      device_type: plat.isIOS ? "ios" : plat.isAndroid ? "android" : "desktop"
    });
    analyticsReady = true;
    while (analyticsQueue.length > 0) {
      const [ev, pr] = analyticsQueue.shift();
      window.posthog.capture(ev, pr);
    }
  };
  document.head.appendChild(s);
}

// =============================================================================
// BOOTSTRAP
// =============================================================================
loadPreferences();
syncTopoButtons();
syncLiftToggleButton();
const chartSelInit = document.getElementById("chart-metric-select");
if (chartSelInit) chartSelInit.value = activeChartMetric;
if (weatherFxOverride !== "auto") {
  const sel = document.getElementById("fx-preview-select");
  if (sel) sel.value = weatherFxOverride;
  const exitBtn = document.getElementById("exit-fx-preview-btn");
  if (exitBtn) exitBtn.classList.remove("hidden");
}
// Sync active tab UI before loading data
switchView(activeView);
initAnalytics();
loadAllData({ forceLive: false });
