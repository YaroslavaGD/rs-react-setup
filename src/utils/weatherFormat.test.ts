import { describe, expect, it } from 'vitest';
import { formatCoordinates, formatLocationHeader, getWeatherDescription } from './weatherFormat';

describe('weatherFormat', () => {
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

  describe('getWeatherDescription', () => {
    it('returns known descriptions', () => {
      expect(getWeatherDescription(0)).toBe('Clear sky');
      expect(getWeatherDescription(66)).toBe('Light freezing rain');
    });

    it('returns code for unknown weather codes', () => {
      expect(getWeatherDescription(999)).toBe('Weather code 999');
    });
  });
});
