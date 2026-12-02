# Harwood White Mountain Powder Hotline — Alpine Telemetry Tracker

A single-file, zero-backend interactive alpine weather and 3D topographic terrain dashboard built for **Cannon Mountain**, **Waterville Valley**, and **Bretton Woods** in New Hampshire's White Mountains.

---

## 1. Core Features & Capabilities

* **Multi-Resort Live Telemetry & Cross-Mountain Advisor:**
  * Tracks real-time and 5-day elevation-specific weather across **Cannon Mountain** (`4,080'`), **Waterville Valley** (`4,004'`), and **Bretton Woods** (`3,100'`).
  * **Pick of the Week Advisor:** Automatically scores all 15 resort-day combinations (3 resorts × 5 days) based on projected summit snowfall, snow-line elevation, cold snowmaking preservation, and summit wind-hold risk (factoring in resort-specific wind shelter).
* **Interactive 3D Copernicus DEM Terrain & Wind Streamer Engine (Three.js / WebGL):**
  * Renders a `24×24` (576-point) **Copernicus GLO-90 (90m) Digital Elevation Model** terrain mesh draped with **OpenTopoMap** tiles and a smooth shaded-relief/contour fallback.
  * Displays animated 3D wind streamlines across upper and lower mountain zones, a live directional wind compass, and floating 3D HUD telemetry cards with sky/precipitation phase detection (Bluebird, Fog, Snow, Sleet/Freezing Mix, Rain).
  * **Camera Presets:** *Alpine Slope View* (default 3/4 view looking from the base lodge up to the summit), *3D Isometric Ridge*, *Top-Down Map (North Up)*, and *Side Elevation Profile*.
* **Vertical Thermal & Snow-Line Analytics:**
  * **3 Elevation Cards per Resort:** Summit, Mid-Mountain, and Base Lodge temperatures, wind chill, relative humidity, wind/gust speeds, 24-hour snow totals, snowmaking conditions (`PRIME`, `MARGINAL`, `OFF`), and surface conditions.
  * **5-Day Elevation & Snow-Line Matrix:** Blends short-range high-resolution hourly data with extended daily forecasts and estimates the wet-bulb snow line (`freezing_level_height - 900 ft`).
  * **48-Hour Vertical Thermal Profile Chart:** HTML5 `<canvas>` multi-band temperature graph with a `32°F` freeze-line reference.
  * **Dual NOAA/NWS Gridpoint Comparison:** Compares official NWS narrative forecasts for distinct Summit and Base NDFD grid cells.
* **Cross-Platform Desktop & Mobile Optimization:**
  * **Desktop:** 1-button mouse drag to orbit, `Shift+Scroll` (or toggleable direct wheel zoom) so normal mouse wheel scrolling passes straight through to the data tables below, and corner-docked HUD cards.
  * **Mobile / Tablet (`≤ 820px`):** Two-finger touch orbit and pinch-to-zoom on the 3D canvas, one-finger vertical page scrolling, docked telemetry cards below the 3D viewport to keep the terrain unobstructed, horizontally swipeable resort/camera bars, and zero-scroll stacked 5-day forecast cards.

---

## 2. Target Resort Specifications & Elevation Bands

| Resort | Region | Summit Band | Mid-Mountain Band | Base Band | Wind Shelter Adjustment |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Cannon Mountain** | Franconia Notch, NH | `4,080 ft` (`1244m`) | `3,000 ft` (`914m`) | `1,900 ft` (`579m`) | `0 mph` (Exposed ridge) |
| **Waterville Valley** | Mt. Tecumseh, NH | `4,004 ft` (`1220m`) | `2,900 ft` (`884m`) | `1,820 ft` (`555m`) | `+3 mph` (Bowl shelter) |
| **Bretton Woods** | Crawford Notch / Rosebrook, NH | `3,100 ft` (`945m`) | `2,350 ft` (`716m`) | `1,600 ft` (`488m`) | `+6 mph` (Gladed shelter) |

---

## 3. Data Sources & Resilience Pipeline

1. **NOAA RRFS CONUS (`ncep_rrfs_conus` via Open-Meteo):**
   * **Resolution:** 3-km horizontal, hourly up to 84 hours (`forecast_days=3`).
   * **Usage:** Current conditions, 48-hour vertical thermal chart, and Days 1–3 high-resolution temperatures, wind vectors, and orographic snowfall.
2. **NOAA GFS Seamless (`gfs_seamless` via Open-Meteo):**
   * **Resolution:** Pressure-level downscaled to exact resort elevation meters (`forecast_days=6`).
   * **Usage:** Days 4–5 extended temperature/snowfall forecasts and `freezing_level_height` for snow-line estimation.
3. **NOAA / National Weather Service (`api.weather.gov` — GYX Gray/Portland, ME):**
   * **Resolution:** 2.5-km NDFD grid cells queried separately at Summit and Base coordinates.
   * **Usage:** Official narrative forecasts, precipitation probabilities, and wind directions.
4. **Copernicus GLO-90 DEM (`api.open-meteo.com/v1/elevation`) & OpenTopoMap:**
   * **Usage:** 6 paced 96-point batches (`576` total points per resort) construct the 3D terrain mesh, draped with zoom-13 `OpenTopoMap` raster tiles across `a`/`b`/`c` subdomains.

### API Stability & Rate-Limit Mitigations
* **Batched Multi-Coordinate Requests:** All 9 elevation bands (3 resorts × 3 elevations) are consolidated into sequential multi-coordinate batch URLs (`1` GFS batch + `1` RRFS batch) rather than 18+ concurrent requests, avoiding Open-Meteo `HTTP 429` concurrency queue limits.
* **Automatic Retries & Multi-Tier Fallbacks:** `fetchJsonWithRetry()` handles transient `429` and `5xx` (`503`) responses with exponential backoff, falling back from `/v1/gfs` to `/v1/forecast` and per-resort 3-point calls if needed.
* **CORS-Safe Terrain Texture Fallback:** If browser CORS or network restrictions block external map tiles, the engine automatically generates a `256×256` bilinearly interpolated hillshade and elevation contour texture directly from the `24×24` DEM grid.

---

## 4. Custom Alert Triggers & Scoring Model

Users can customize four live alert thresholds in the bottom drawer:
* **Max Summit Temp:** Default `28°F`
* **Max Snow Line:** Default `2,200 ft`
* **Max Summit Gusts:** Default `40 mph`
* **Min 24h Summit Snow:** Default `2.0 in`

### Pick of the Week Scoring Formula
Each mountain-day starts at a baseline of **50 points** (`clamped 5–99`):
* **Snow Accumulation:** `+6.5 pts` per inch of summit snow (up to `+35 pts`).
* **Thermal Preservation:** `+16 pts` if summit max $\le 28^\circ\text{F}$; `+10 pts` if $\le 32^\circ\text{F}$; `-18 pts` if $> 38^\circ\text{F}$.
* **Rain / High Snow-Line Penalty:** `-28 pts` if precipitation $> 0.1"$ and the snow line rises above mid-mountain elevation.
* **Wind Hold Risk:** Using `effectiveGust = max(0, summitGust - windShelterBonus)`, deducts `-30 pts` if $> 45\text{ mph}$, `-14 pts` if $> 35\text{ mph}$, or awards `+6 pts` if $\le 22\text{ mph}$.

---

## 5. Future Hosting Recommendations

* **Static Scheduled Snapshot (`GitHub Actions` + `GitHub Pages` / `Netlify`):** For maximum reliability on a hosted site, run a scheduled background job every 30–60 minutes (offset off the top of the hour) to fetch the batched Open-Meteo and NWS payloads into a static `telemetry.json` file. Serving `telemetry.json` alongside the HTML eliminates client-side `503` exposure during peak weather-model hours while keeping the **Refresh All Peaks** button available as an on-demand live override.