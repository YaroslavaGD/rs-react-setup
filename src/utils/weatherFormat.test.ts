import { describe, expect, it } from 'vitest';
import {
  convertWindSpeed,
  formatCoordinates,
  formatLocationHeader,
  formatTemperature,
  formatUpdatedTime,
  formatWindSpeed,
  getBrickKind,
  getWeatherCategory,
  getWeatherDescription,
  toDisplayTemperature,
} from './weatherFormat';

describe('weatherFormat / location & coordinates', () => {
  describe('formatCoordinates', () => {
    it('format + and - coordinates to two decimal places', () => {
      expect(formatCoordinates(52.52008, 13.404954)).toBe('52.52, 13.40');
      expect(formatCoordinates(-33.86882, 151.209296)).toBe('-33.87, 151.21');
    });
  });

  describe('formatLocationHeader', () => {
    it('joins available region and country', () => {
      expect(formatLocationHeader('Berlin', 'State of Berlin', 'Germany')).toBe(
        'Berlin // State of Berlin, Germany',
      );
      expect(formatLocationHeader('Marzahn', 'Berlin')).toBe('Marzahn // Berlin');
      expect(formatLocationHeader('Tokyo', undefined, 'Japan')).toBe('Tokyo // Japan');
      expect(formatLocationHeader('Reykjavik')).toBe('Reykjavik');
    });
  });
});

describe('weatherFormat / description & temperature', () => {
  describe('getWeatherDescription', () => {
    it('returns known descriptions', () => {
      expect(getWeatherDescription(0)).toBe('Clear sky');
      expect(getWeatherDescription(66)).toBe('Light freezing rain');
    });

    it('returns code for unknown weather codes', () => {
      expect(getWeatherDescription(999)).toBe('Weather code 999');
    });
  });

  describe('formatTemperature and toDisplayTemperature', () => {
    it('keeps metric values and rounds formatted display string', () => {
      expect(toDisplayTemperature(12.6, 'metric')).toBe(12.6);
      expect(formatTemperature(12.6, 'metric')).toBe('13°C');
    });

    it('converts to fahrenheit and show where rounding changes the result', () => {
      // 4 * 1.8 + 32 = 39.2 -> 39°F
      expect(toDisplayTemperature(4, 'imperial')).toBeCloseTo(39.2, 5);
      expect(formatTemperature(4, 'imperial')).toBe('39°F');

      // 6 * 1.8 + 32 = 42.8 -> 43°F
      expect(toDisplayTemperature(6, 'imperial')).toBeCloseTo(42.8, 5);
      expect(formatTemperature(6, 'imperial')).toBe('43°F');
    });

    it('handles zero, negative values, and the -40 crossover point', () => {
      expect(toDisplayTemperature(0, 'metric')).toBe(0);
      expect(formatTemperature(0, 'metric')).toBe('0°C');
      expect(toDisplayTemperature(0, 'imperial')).toBeCloseTo(32, 5);
      expect(formatTemperature(0, 'imperial')).toBe('32°F');

      // -40 °C === -40 °F
      expect(toDisplayTemperature(-40, 'imperial')).toBeCloseTo(-40, 5);
      expect(formatTemperature(-40, 'imperial')).toBe('-40°F');

      expect(toDisplayTemperature(-5.6, 'metric')).toBe(-5.6);
      expect(formatTemperature(-5.6, 'metric')).toBe('-6°C');
      expect(formatTemperature(-10, 'imperial')).toBe('14°F');
    });
  });
});

describe('weatherFormat / wind speed', () => {
  describe('convertWindSpeed and formatWindSpeed', () => {
    it('keeps km/h for metric and rounds formatted string', () => {
      expect(convertWindSpeed(14.6, 'metric')).toBe(14.6);
      expect(formatWindSpeed(14.6, 'metric')).toBe('15 km/h');
    });

    it('converts km/h to mph and rounds down or up around half', () => {
      // 20 * 0.621371 = 12.42742 -> 12 mph
      expect(convertWindSpeed(20, 'imperial')).toBeCloseTo(12.42742, 5);
      expect(formatWindSpeed(20, 'imperial')).toBe('12 mph');

      // 25 * 0.621371 = 15.534275 -> 16 mph
      expect(convertWindSpeed(25, 'imperial')).toBeCloseTo(15.534275, 5);
      expect(formatWindSpeed(25, 'imperial')).toBe('16 mph');
    });
  });
});

describe('weatherFormat / time', () => {
  describe('formatUpdatedTime', () => {
    it('shows only the time for a snapshot from the same calendar day', () => {
      const fetchedAt = new Date(2026, 11, 9, 21, 40);
      const now = new Date(2026, 11, 9, 23, 59);
      expect(formatUpdatedTime(fetchedAt.getTime(), now.getTime())).toBe('21:40');
    });

    it('shows date and time after midnight, even if only 10 minutes passed', () => {
      const fetchedAt = new Date(2026, 11, 8, 23, 55);
      const now = new Date(2026, 11, 9, 0, 5);
      expect(formatUpdatedTime(fetchedAt.getTime(), now.getTime())).toBe('8 Dec, 23:55');
    });

    it('shows date and time for the same day and month of another year', () => {
      const fetchedAt = new Date(2025, 11, 8, 23, 55);
      const now = new Date(2026, 11, 8, 23, 55);
      expect(formatUpdatedTime(fetchedAt.getTime(), now.getTime())).toBe('8 Dec 2025, 23:55');
    });

    it('shows date and time for the same day number of another month', () => {
      const fetchedAt = new Date(2026, 10, 8, 23, 55);
      const now = new Date(2026, 11, 8, 23, 55);
      expect(formatUpdatedTime(fetchedAt.getTime(), now.getTime())).toBe('8 Nov, 23:55');
    });

    it('shows the year when the year changed, even if only 20 minutes passed', () => {
      const fetchedAt = new Date(2026, 11, 31, 23, 50);
      const now = new Date(2027, 0, 1, 0, 10);
      expect(formatUpdatedTime(fetchedAt.getTime(), now.getTime())).toBe('31 Dec 2026, 23:50');
    });
  });
});

describe('weatherFormat / category', () => {
  describe('getWeatherCategory', () => {
    it('maps weather codes to categories', () => {
      expect(getWeatherCategory(0)).toBe('sunny');
      expect(getWeatherCategory(3)).toBe('cloudy');
      expect(getWeatherCategory(48)).toBe('fog');
      expect(getWeatherCategory(61)).toBe('rain');
      expect(getWeatherCategory(66)).toBe('rain');
      expect(getWeatherCategory(77)).toBe('snow');
      expect(getWeatherCategory(99)).toBe('storm');
    });

    it('falls back to cloudy for unknown codes', () => {
      expect(getWeatherCategory(999)).toBe('cloudy');
    });
  });
});

describe('weatherFormat / brick kind', () => {
  it('uses weather category when weather exists, even with an error', () => {
    const weather = { tempC: 5, code: 61, fetchedAt: 0 };
    expect(getBrickKind(weather, 'success')).toBe('rain');
    expect(getBrickKind(weather, 'error')).toBe('rain');
  });

  it('is offline only for an error without weather', () => {
    expect(getBrickKind(undefined, 'error')).toBe('offline');
  });

  it('falls back to cloudy without weather and without an error', () => {
    expect(getBrickKind(undefined, 'idle')).toBe('cloudy');
    expect(getBrickKind(undefined, 'loading')).toBe('cloudy');
  });
});
