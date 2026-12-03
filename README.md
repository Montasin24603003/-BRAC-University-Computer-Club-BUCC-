# KrishokBondhu AI — কৃষক বন্ধু AI

KrishokBondhu is a Bangladesh-focused farm companion for rice field reporting, crop calendars, weather-aware planning, river and disaster monitoring, and farm input estimation.

## Start locally

```bash
npm install
npm run dev
```

Run these commands from this project folder, where `package.json` is located.

## Rice Doctor and pest watch

- Create a rice field report with up to five photos, division, district, crop stage, observed symptoms, and nearby weather context.
- Reports and photos are stored in this browser using IndexedDB. This frontend does not upload reports to a shared server.
- The Pest Watch dashboard groups only the reports saved on this device. It is not a national outbreak dashboard.
- No image diagnosis model is bundled. When no model endpoint is configured, the app says so and links farmers to the official BRRI Rice Solution service: <https://ricesolution.brri.gov.bd/>.

To connect a hosted model, set `VITE_RICE_DIAGNOSIS_API_URL` to a trusted HTTPS endpoint that accepts multipart fields `photos` (repeated), `division`, `district`, `cropStage`, `symptoms`, and optional JSON `weather`. It should return:

```json
{
  "issue": "Possible issue name",
  "confidence": 0.82,
  "actions": ["Conservative scouting or management action"]
}
```

Keep model credentials on the server; Vite environment variables are exposed to the browser. Treat the model response as a possible match, not a confirmed diagnosis. Connect only an evaluated rice-specific model and route uncertain or severe cases to local agricultural extension support.

## Other tools

- Interactive farm suitability map and weather/soil telemetry for Bangladesh hubs.
- Month-by-month crop calendar and searchable crop care guide.
- Personal field task planner saved locally in the browser.
- River flow outlooks, indicative weather and flood alerts, and crop/fertilizer scenario simulator.

Weather, soil, and river data are fetched client-side from public APIs. Outputs are estimates and should be checked against field observations and local Department of Agricultural Extension advice.
