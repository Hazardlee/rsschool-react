import { useEffect, useState } from 'react';
import { fetchCurrentWeather, geocodeCity, type Weather } from '../api/openMeteo';
import type { Status, Units } from '../types';

export type SearchQuery = {
  city: string;
  // Not used for the request (we always fetch °C); kept so the result knows how to display/save.
  units: Units;
};

export type SearchResult = {
  name: string;
  latitude: number;
  longitude: number;
  weather: Weather;
};

export type WeatherSearchState = {
  status: Status;
  data: SearchResult | null;
  error: string | null;
};

// A finished search, tagged with the query it answers.
type SettledSearch = {
  query: SearchQuery;
  status: Extract<Status, 'success' | 'error'>;
  data: SearchResult | null;
  error: string | null;
};

const IDLE_STATE: WeatherSearchState = { status: 'idle', data: null, error: null };
// Decision: clear the previous result while the new search loads.
const LOADING_STATE: WeatherSearchState = { status: 'loading', data: null, error: null };

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

export function toUserMessage(error: unknown): string {
  if (error instanceof TypeError) {
    // fetch throws TypeError ("Failed to fetch") when the network request itself fails
    return "Couldn't reach the weather service. Check your connection.";
  }
  if (error instanceof Error && error.message) {
    // our own errors, e.g. 'City "X" was not found.', already carry a readable message
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}

async function runSearch(
  query: SearchQuery,
  signal: AbortSignal,
  onSettled: (result: SettledSearch) => void,
): Promise<void> {
  try {
    const location = await geocodeCity(query.city, signal);
    const weather = await fetchCurrentWeather(location.latitude, location.longitude, signal);

    // Replaced or unmounted between the last await and here.
    if (signal.aborted) {
      return;
    }

    onSettled({
      query,
      status: 'success',
      data: {
        name: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        weather,
      },
      error: null,
    });
  } catch (error: unknown) {
    // Replaced, not failed.
    if (isAbortError(error) || signal.aborted) {
      return;
    }

    onSettled({ query, status: 'error', data: null, error: toUserMessage(error) });
  }
}

export function useWeatherSearch(query: SearchQuery | null): WeatherSearchState {
  const [settled, setSettled] = useState<SettledSearch | null>(null);

  useEffect(() => {
    if (query === null) {
      // Nothing searched yet: stay idle.
      return;
    }

    const controller = new AbortController();
    void runSearch(query, controller.signal, setSettled);

    return () => controller.abort();
  }, [query]);

  // Loading is derived, not stored: a query with no matching settled result is in flight.
  if (query === null) {
    return IDLE_STATE;
  }
  if (settled === null || settled.query !== query) {
    return LOADING_STATE;
  }
  return { status: settled.status, data: settled.data, error: settled.error };
}
