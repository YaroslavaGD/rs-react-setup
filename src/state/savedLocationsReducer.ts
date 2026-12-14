import type { SavedLocation, WeatherSnapshot } from '../types/weather';

export type SavedLocationsAction =
  | { type: 'added'; location: SavedLocation }
  | { type: 'removed'; id: string }
  | { type: 'refetchStarted'; id: string }
  | { type: 'fetchSucceeded'; id: string; weather: WeatherSnapshot }
  | { type: 'fetchFailed'; id: string; error: string };

function updateItem(
  state: SavedLocation[],
  id: string,
  update: (item: SavedLocation) => SavedLocation,
): SavedLocation[] {
  if (!state.some((item) => item.id === id)) {
    return state;
  }

  return state.map((item) => (item.id === id ? update(item) : item));
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'added': {
      if (state.some((item) => item.id === action.location.id)) {
        return state;
      }
      return [...state, action.location];
    }

    case 'removed': {
      const next = state.filter((item) => item.id !== action.id);
      return next.length === state.length ? state : next;
    }

    case 'refetchStarted': {
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'loading',
        error: undefined,
      }));
    }

    case 'fetchSucceeded': {
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'success',
        weather: action.weather,
        error: undefined,
      }));
    }

    case 'fetchFailed': {
      return updateItem(state, action.id, (item) => ({
        ...item,
        status: 'error',
        error: action.error,
      }));
    }
  }
}
