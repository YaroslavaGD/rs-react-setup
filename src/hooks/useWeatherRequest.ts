import { useEffect, type Dispatch } from 'react';
import type { SavedLocation } from '../types/weather';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import { fetchCurrentWeather } from '../api/weather';

type Place = Pick<SavedLocation, 'id' | 'latitude' | 'longitude'>;

async function loadWeather(
  place: Place,
  signal: AbortSignal,
  dispatch: Dispatch<SavedLocationsAction>,
): Promise<void> {
  try {
    const weather = await fetchCurrentWeather(place.latitude, place.longitude, signal);

    if (signal.aborted) {
      return;
    }

    dispatch({ type: 'fetchSucceeded', id: place.id, weather });
  } catch (error) {
    if (signal.aborted) {
      return;
    }

    const message = error instanceof Error ? error.message : 'Unknown error';
    dispatch({ type: 'fetchFailed', id: place.id, error: message });
  }
}

export function useWeatherRequest(
  location: SavedLocation | undefined,
  dispatch: Dispatch<SavedLocationsAction>,
): void {
  const id = location?.id;
  const latitude = location?.latitude;
  const longitude = location?.longitude;
  const isLoading = location?.status === 'loading';

  useEffect(() => {
    const controller = new AbortController();

    if (isLoading && id !== undefined && latitude !== undefined && longitude !== undefined) {
      void loadWeather({ id, latitude, longitude }, controller.signal, dispatch);
    }

    return () => controller.abort();
  }, [id, latitude, longitude, isLoading, dispatch]);
}
