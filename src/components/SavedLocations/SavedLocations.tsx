import { useId } from 'react';
import type { SavedLocation } from '../../types/weather';
import { SavedLocationItem } from '../SavedLocationItem/SavedLocationItem';
import './SavedLocations.css';

interface SavedLocationProps {
  locations: SavedLocation[];
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}

const CLASSES = {
  locations: 'saved-locations',
  heading: 'saved-locations__heading',
  empty: 'saved-locations__empty',
  list: 'saved-locations__list',
  listItem: 'saved-locations__list-item',
};

export function SavedLocations({ locations, onRefetch, onRemove }: SavedLocationProps) {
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
              <SavedLocationItem location={location} onRefetch={onRefetch} onRemove={onRemove} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
