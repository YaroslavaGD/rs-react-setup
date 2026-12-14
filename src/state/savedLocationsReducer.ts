import type { SavedLocation } from '../types/weather';

export type SavedLocationsAction =
  | { type: 'added'; location: SavedLocation }
  | { type: 'removed'; id: string };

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
  }
}
