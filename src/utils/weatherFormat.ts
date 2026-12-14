import type { BrickKind, Status, Units, WeatherCategory, WeatherSnapshot } from '../types/weather';

const WEATHER_CODE_DESCRIPTIONS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Light snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  77: 'Snow grains',
  85: 'Slight snow showers',
  86: 'Heavy snow showers',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
};

const CELSIUS_TO_FAHRENHEIT_SCALE = 9 / 5;
const FAHRENHEIT_FREEZING_POINT = 32;
const KMH_TO_MPH = 0.621371;
export function formatCoordinates(latitude: number, longitude: number): string {
  return `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
}

export function formatLocationHeader(name: string, region?: string, country?: string): string {
  const area = [region, country].filter(Boolean).join(', ');

  return area ? `${name} // ${area}` : name;
}

export function getWeatherDescription(code: number): string {
  return WEATHER_CODE_DESCRIPTIONS[code] ?? `Weather code ${code}`;
}

export function toDisplayTemperature(tempC: number, units: Units): number {
  if (units === 'imperial') {
    return tempC * CELSIUS_TO_FAHRENHEIT_SCALE + FAHRENHEIT_FREEZING_POINT;
  }
  return tempC;
}

export function formatTemperature(tempC: number, units: Units): string {
  const symbol = units === 'metric' ? '°C' : '°F';
  const value = Math.round(toDisplayTemperature(tempC, units));

  return `${value}${symbol}`;
}

export function convertWindSpeed(windSpeedKmh: number, units: Units): number {
  if (units === 'imperial') {
    return windSpeedKmh * KMH_TO_MPH;
  }

  return windSpeedKmh;
}

export function formatWindSpeed(windSpeedKmh: number, units: Units): string {
  const value = Math.round(convertWindSpeed(windSpeedKmh, units));
  const label = units === 'imperial' ? ' mph' : ' km/h';
  return `${value}${label}`;
}
export function formatUpdatedTime(fetchedAt: number, now = Date.now()): string {
  const date = new Date(fetchedAt);
  const today = new Date(now);
  const isSameDay =
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate();

  const time = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isSameDay) {
    return time;
  }

  const dayLabel = date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });

  return `${dayLabel}, ${time}`;
}

const WEATHER_CATEGORY_BY_CODE: Record<number, WeatherCategory> = {
  0: 'sunny',
  1: 'sunny',
  2: 'cloudy',
  3: 'cloudy',
  45: 'fog',
  48: 'fog',
  51: 'rain',
  53: 'rain',
  55: 'rain',
  56: 'rain',
  57: 'rain',
  61: 'rain',
  63: 'rain',
  65: 'rain',
  66: 'rain',
  67: 'rain',
  80: 'rain',
  81: 'rain',
  82: 'rain',
  71: 'snow',
  73: 'snow',
  75: 'snow',
  77: 'snow',
  85: 'snow',
  86: 'snow',
  95: 'storm',
  96: 'storm',
  99: 'storm',
};

export function getWeatherCategory(code: number): WeatherCategory {
  return WEATHER_CATEGORY_BY_CODE[code] ?? 'cloudy';
}

export function getBrickKind(weather: WeatherSnapshot | undefined, status: Status): BrickKind {
  if (weather) return getWeatherCategory(weather.code);

  return status === 'error' ? 'offline' : 'cloudy';
}
