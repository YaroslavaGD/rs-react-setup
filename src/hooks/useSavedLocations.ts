import { useReducer } from 'react';
import { MOCK_SAVED_LOCATIONS } from '../mocks/savedLocations.mock';
import type { SavedLocation } from '../types/weather';
import { savedLocationsReducer } from '../state/savedLocationsReducer';

export function useSavedLocations(current: SavedLocation | undefined, onSaved: () => void) {
  const [locations, dispatch] = useReducer(savedLocationsReducer, MOCK_SAVED_LOCATIONS);

  const saved = current && locations.find((item) => item.id === current.id);
  const isSaved = saved !== undefined && saved.units === current?.units;
  const willReplace = saved !== undefined && !isSaved;

  function save(location: SavedLocation) {
    dispatch({ type: 'removed', id: location.id });
    dispatch({ type: 'added', location });
    onSaved();
  }

  return { locations, dispatch, isSaved, willReplace, save };
}
