import type { SavedLocation } from '../types/weather';

export const MOCK_SAVED_LOCATIONS: SavedLocation[] = [
  {
    id: '2950159',
    name: 'Berlin',
    region: 'State of Berlin',
    country: 'Germany',
    latitude: 52.52437,
    longitude: 13.41053,
    units: 'metric',
    status: 'success',
    weather: {
      tempC: 14,
      code: 71,
      windSpeedKmh: 12,
      fetchedAt: 1765290600000,
    },
  },
  {
    id: '4659557',
    name: 'Springfield',
    region: 'Tennessee',
    country: 'United States',
    latitude: 36.50921,
    longitude: -86.885,
    units: 'imperial',
    status: 'success',
    weather: {
      tempC: 20,
      code: 0,
      windSpeedKmh: 5,
      fetchedAt: 1765290600000,
    },
  },
  {
    id: '2643743',
    name: 'London',
    country: 'United Kingdom',
    latitude: 51.50853,
    longitude: -0.12574,
    units: 'metric',
    status: 'loading',
    weather: {
      tempC: 9,
      code: 95,
      windSpeedKmh: 18,
      fetchedAt: 1765289700000,
    },
  },
  {
    id: '3413829',
    name: 'Reykjavik',
    region: 'Capital Region',
    country: 'Iceland',
    latitude: 64.14658,
    longitude: -21.94263,
    units: 'metric',
    status: 'error',
    error: 'Network timeout while syncing sector data',
  },

  // error with update, but with old weather, 25 min earlier
  {
    id: 'berlin-stale-error',
    name: 'Berlin',
    region: 'State of Berlin',
    country: 'Germany',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    status: 'error',
    error: 'Network timeout while syncing sector data',
    weather: {
      tempC: 11,
      code: 2,
      windSpeedKmh: 16,
      fetchedAt: Date.now() - 1000 * 60 * 25,
    },
  },

  // error without weather and with empty error
  {
    id: 'oslo-empty-error',
    name: 'Oslo',
    country: 'Norway',
    latitude: 59.91,
    longitude: 10.75,
    units: 'metric',
    status: 'error',
    error: '   ',
  },

  // without windSpeedKmh
  {
    id: 'kyoto-no-wind',
    name: 'Kyoto',
    country: 'Japan',
    latitude: 35.01,
    longitude: 135.77,
    units: 'imperial',
    status: 'success',
    weather: {
      tempC: 18,
      code: 0,
      fetchedAt: Date.now() - 1000 * 60 * 5,
    },
  },

  // update error, but weather two days before
  {
    id: 'hamburg-stale-two-days',
    name: 'Hamburg',
    country: 'Germany',
    latitude: 53.55,
    longitude: 9.99,
    units: 'metric',
    status: 'error',
    error: 'Failed to reach weather service',
    weather: {
      tempC: 4,
      code: 61,
      windSpeedKmh: 22,
      fetchedAt: Date.now() - 1000 * 60 * 60 * 48,
    },
  },
];
