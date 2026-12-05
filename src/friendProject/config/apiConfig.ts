/**
 * Climate API Configuration
 * -------------------------
 * Update `CUSTOM_BACKEND_URL` (or set VITE_CLIMATE_API_URL in .env)
 * to point this frontend to your own backend API later.
 *
 * By default, the app queries the live Open-Meteo Historical Archive
 * and Forecast APIs for Bangladesh's 8 administrative divisions.
 */

export const CLIMATE_API_CONFIG = {
  /**
   * Optional custom backend URL (e.g. "https://api.yourdomain.com/v1/climate").
   * Leave empty to use the public Open-Meteo APIs directly.
   */
  CUSTOM_BACKEND_URL: import.meta.env.VITE_CLIMATE_API_URL || '',

  /** Live Open-Meteo Historical Weather Archive API (1940–present) */
  OPEN_METEO_ARCHIVE_URL: 'https://archive-api.open-meteo.com/v1/archive',

  /** Live Open-Meteo Current Forecast API for real-time telemetry */
  OPEN_METEO_FORECAST_URL: 'https://api.open-meteo.com/v1/forecast',

  /** Request timeout in milliseconds */
  TIMEOUT_MS: 8000,

  /** Year range available in the interactive timeline */
  MIN_YEAR: 1990,
  MAX_YEAR: 2026,
  BASELINE_START_YEAR: 1991,
  BASELINE_END_YEAR: 2000,
} as const;

