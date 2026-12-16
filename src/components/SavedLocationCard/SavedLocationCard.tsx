import type { Dispatch } from 'react';
import { useWeatherRequest } from '../../hooks/useWeatherRequest';
import type { SavedLocationsAction } from '../../state/savedLocationsReducer';
import type { SavedLocation } from '../../types/weather';
import { SavedLocationItem } from '../SavedLocationItem/SavedLocationItem';

interface SavedLocationCardProps {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
}

export function SavedLocationCard({ location, dispatch }: SavedLocationCardProps) {
  useWeatherRequest(location, dispatch);

  return (
    <SavedLocationItem
      location={location}
      onRefetch={(id) => dispatch({ type: 'refetchStarted', id })}
      onRemove={(id) => dispatch({ type: 'removed', id })}
    />
  );
}
