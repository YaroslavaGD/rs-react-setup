import { useReducer } from 'react';
import { savedLocationsReducer } from '../state/savedLocationsReducer';
import { useWeatherRequest } from './useWeatherRequest';
import type { SearchedLocation, Units } from '../types/weather';

export function useCurrentResult() {
  const [current, dispatch] = useReducer(savedLocationsReducer, []);

  const selected = current[0];

  useWeatherRequest(selected, dispatch);

  function clear() {
    if (selected) {
      dispatch({ type: 'removed', id: selected.id });
    }
  }

  function select(place: SearchedLocation, units: Units) {
    clear();
    dispatch({
      type: 'added',
      location: { ...place, units, status: 'loading' },
    });
  }

  function retry() {
    if (selected) {
      dispatch({ type: 'refetchStarted', id: selected.id });
    }
  }

  return { selected, select, clear, retry };
}
