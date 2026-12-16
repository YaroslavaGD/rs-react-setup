import { useCallback, useEffect } from 'react';
import type { SavedLocation } from '../types/weather';
import { savedLocationsReducer, type SavedLocationsAction } from '../state/savedLocationsReducer';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'weather-dashboard:saved-locations';
export function useSavedLocations(current: SavedLocation | undefined, onSaved: () => void) {
  const [locations, setLocations] = useLocalStorage<SavedLocation[]>(STORAGE_KEY, []);

  useEffect(() => {
    setLocations((list) =>
      list.map((item): SavedLocation => ({ ...item, status: 'loading', error: undefined })),
    );
  }, [setLocations]);

  const dispatch = useCallback(
    (action: SavedLocationsAction) =>
      setLocations((previous) => savedLocationsReducer(previous, action)),
    [setLocations],
  );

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
