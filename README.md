# Harwood White Mountain Powder Hotline

Live elevation-specific alpine weather, interactive 3D topographic wind & snowfall atmosphere, and 5-day **Pick of the Week** ski advisor for **Cannon Mountain**, **Waterville Valley**, and **Bretton Woods** in New Hampshire's White Mountains.

**Live App:** https://doowrah-sys.github.io/powder-hotline/

## Highlights
* **3D Copernicus 90m DEM Terrain & Topographic Maps:** Pre-baked `24×24` elevation meshes draped with **OpenTopoMap** (with understated **USGS Topo** toggle & automatic fallback).
* **Immersive Live Weather Atmosphere:** Full-viewport 3D snowfall, wind streamlines, sunbeams, drifting clouds, fog, rain, and sleet driven by live summit telemetry.
* **Zero-429 Snapshot Pipeline:** A scheduled GitHub Action updates `data/telemetry.json` every 30 minutes (`:12` and `:42`), giving family and friends instant loads with zero upstream rate-limit errors.
* **Desktop + iPhone/Android App (PWA):** Open the live link in Safari (iPhone) → **Share → Add to Home Screen**, or Chrome (Android) → **Install app**.

## Local Testing
* **Direct file test:** Double-click `index.html`.
* **Local Wi-Fi / PWA server:** Run `preview-local.ps1` in PowerShell.
* **Zero-API Mock & FX Preview:** Open `index.html?mock=1&fx=heavy_snow` or use the **Info & Test Tools** tab.
