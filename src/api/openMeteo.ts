import type { SavedLocation } from '../types';

// Same shape as the cached result on a saved location. Temperature is always °C;
// converting for imperial display happens elsewhere.
export type Weather = NonNullable<SavedLocation['weather']>;

export interface GeoLocation {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

// Fetches a URL and returns the parsed body as `unknown`, so every caller has to
// check the shape before using it. Aborts reject with an AbortError from fetch.
async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`The weather service responded with an error (${response.status}).`);
  }
  const data: unknown = await response.json();
  return data;
}

function toGeoLocation(value: unknown): GeoLocation | null {
  if (!isRecord(value)) {
    return null;
  }
  const { name, country, latitude, longitude } = value;
  if (typeof name !== 'string' || typeof latitude !== 'number' || typeof longitude !== 'number') {
    return null;
  }
  return typeof country === 'string'
    ? { name, country, latitude, longitude }
    : { name, latitude, longitude };
}

// Step 1 of a search: city name -> coordinates (best match only).
export async function geocodeCity(city: string, signal?: AbortSignal): Promise<GeoLocation> {
  const params = new URLSearchParams({ name: city, count: '1', language: 'en', format: 'json' });
  const data = await getJson(`${GEOCODING_URL}?${params.toString()}`, signal);

  const results: unknown = isRecord(data) ? data.results : undefined;
  const location = Array.isArray(results) ? toGeoLocation(results[0]) : null;
  if (!location) {
    throw new Error(`City "${city}" was not found.`);
  }
  return location;
}

// Step 2 of a search (and every refetch): coordinates -> current weather in °C.
export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: 'celsius',
  });
  const data = await getJson(`${FORECAST_URL}?${params.toString()}`, signal);

  const current: unknown = isRecord(data) ? data.current : undefined;
  if (
    !isRecord(current) ||
    typeof current.temperature_2m !== 'number' ||
    typeof current.weather_code !== 'number'
  ) {
    throw new Error('The weather service returned an unexpected response.');
  }
  return { tempC: current.temperature_2m, code: current.weather_code, fetchedAt: Date.now() };
}
