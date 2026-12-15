import { useId, type Dispatch } from 'react';
import type { SavedLocation } from '../../types/weather';
import './SavedLocations.css';
import type { SavedLocationsAction } from '../../state/savedLocationsReducer';
import { SavedLocationCard } from '../SavedLocationCard/SavedLocationCard';

interface SavedLocationProps {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}

const CLASSES = {
  locations: 'saved-locations',
  heading: 'saved-locations__heading',
  empty: 'saved-locations__empty',
  list: 'saved-locations__list',
  listItem: 'saved-locations__list-item',
};

export function SavedLocations({ locations, dispatch }: SavedLocationProps) {
  const headingId = useId();
  const isEmpty = locations.length === 0;
  return (
    <section className={CLASSES.locations} aria-labelledby={headingId}>
      <h2 id={headingId} className={CLASSES.heading}>
        Saved locations // Registered Sectors ({locations.length})
      </h2>

      {isEmpty ? (
        <p className={CLASSES.empty}>No saved locations yet. Add a sector to track weather.</p>
      ) : (
        <ul className={CLASSES.list}>
          {locations.map((location) => (
            <li className={CLASSES.listItem} key={location.id}>
              <SavedLocationCard location={location} dispatch={dispatch} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
