export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherSnapshot {
  tempC: number;
  code: number;
  windSpeedKmh?: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  region?: string;
  country?: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherSnapshot;
  status: Status;
  error?: string;
}

export type WeatherCategory = 'sunny' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm';

export type BrickKind = WeatherCategory | 'offline';

export type SearchedLocation = Pick<
  SavedLocation,
  'id' | 'name' | 'region' | 'country' | 'latitude' | 'longitude'
>;
