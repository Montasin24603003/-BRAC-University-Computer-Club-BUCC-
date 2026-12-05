# KrishokBondhu AI (কৃষক বন্ধু AI) — Bangladesh Precision Agriculture

A farmer-friendly, responsive web platform for Bangladesh agriculture covering **field weather & soil suitability, 3D crop growth models, fertilizer planning, river & disaster alerts, crop care, biotechnology education, and microfinance budgeting**.

## Connected Public APIs (Keyless, Client-Side)

All currently connected data sources are public, keyless endpoints — **no API keys or secrets are stored in browser code**:

| Feature | API / Data Source | Fallback Behavior |
|---|---|---|
| Weather, Soil Moisture, ET₀ & 7-Day Forecast | `https://api.open-meteo.com/v1/forecast` | Falls back to a labeled offline sample baseline |
| Air Quality (US AQI, PM2.5) | `https://air-quality-api.open-meteo.com/v1/air-quality` | Gracefully omitted if unavailable |
| Topsoil Properties (pH, Organic Carbon, Clay/Sand) | `https://rest.isric.org/soilgrids/v2.0/properties/query` | Falls back to Bangladesh regional AEZ baseline |
| River Discharge & 14-Day Flood Forecast | `https://flood-api.open-meteo.com/v1/flood` | Displays station loading/unavailable state |
| Bay of Bengal Marine Waves & Swells | `https://marine-api.open-meteo.com/v1/marine` | Gracefully shows offline status badge |
| Regional Seismic Activity (`M >= 3.5`) | `https://earthquake.usgs.gov/fdsnws/event/1/query` | Gracefully shows offline status badge |
| Satellite Natural Hazard Events | `https://eonet.gsfc.nasa.gov/api/v3/events` | Gracefully shows offline status badge |
| 3D Crop Botanical Profiles & Reference Photos | Wikipedia REST Summary API & iNaturalist Taxa API (`api.inaturalist.org/v1/taxa`) | Falls back to curated local agronomic specs |
| Reverse Geocoding & Map Tiles | OpenStreetMap Nominatim, OSM Tiles, Esri World Imagery | Falls back to GPS coordinate label |

> **Future Backend / Private API Keys**: If you later integrate private APIs (e.g., paid satellite imagery or ML disease inference), keep those API keys on a server-side proxy (Node/FastAPI/Cloud Functions) and never place private keys in `VITE_*` client environment variables.

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
