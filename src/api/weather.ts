import type { SearchedLocation, WeatherSnapshot } from '../types/weather';

const LOCATION_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const MAX_SEARCH_RESULTS = 5;
const SEARCH_LANGUAGE = 'en';

const NETWORK_ERROR = 'Network error. Check your connection and try again.';
const BAD_RESPONSE_ERROR = 'Unexpected response from the weather service.';

interface LocationItem {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
}

interface LocationResponse {
  results?: LocationItem[];
}

interface ForecastResponse {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
    wind_speed_10m?: number;
  };
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }

    throw new Error(NETWORK_ERROR, { cause: error });
  }

  if (!response.ok) {
    throw new Error(`Weather service error (HTTP ${response.status}).`);
  }

  try {
    return (await response.json()) as T;
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }

    throw new Error(BAD_RESPONSE_ERROR, { cause: error });
  }
}

function toSearchedLocation(item: LocationItem): SearchedLocation {
  return {
    id: String(item.id),
    name: item.name,
    region: item.admin1,
    country: item.country,
    latitude: item.latitude,
    longitude: item.longitude,
  };
}

export async function searchLocations(
  query: string,
  signal?: AbortSignal,
): Promise<SearchedLocation[]> {
  const name = query.trim();

  if (!name) {
    return [];
  }

  const params = new URLSearchParams({
    name,
    count: String(MAX_SEARCH_RESULTS),
    language: SEARCH_LANGUAGE,
  });

  const data = await getJson<LocationResponse>(`${LOCATION_URL}?${params}`, signal);

  return (data.results ?? []).map((item) => toSearchedLocation(item));
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherSnapshot> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code,wind_speed_10m',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
  });

  const { current } = await getJson<ForecastResponse>(`${FORECAST_URL}?${params}`, signal);

  if (current?.temperature_2m === undefined || current.weather_code === undefined) {
    throw new Error(BAD_RESPONSE_ERROR);
  }

  return {
    tempC: current.temperature_2m,
    code: current.weather_code,
    windSpeedKmh: current.wind_speed_10m,
    fetchedAt: Date.now(),
  };
}
