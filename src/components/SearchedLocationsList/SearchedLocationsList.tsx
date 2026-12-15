import type { SearchedLocation } from '../../types/weather';
import { formatLocationHeader } from '../../utils/weatherFormat';
import './SearchedLocationsList.css';

const CLASSES = {
  list: 'candidate-list',
  item: 'candidate-list__item',
  button: 'candidate-list__button',
};

interface SearchedLocationsProps {
  searchedLocations: SearchedLocation[];
  onSelect: (place: SearchedLocation) => void;
}

export function SearchedLocationsList({ searchedLocations, onSelect }: SearchedLocationsProps) {
  if (searchedLocations.length === 0) {
    return null;
  }

  return (
    <ul className={CLASSES.list} aria-label="Found places">
      {searchedLocations.map((place) => (
        <li className={CLASSES.item} key={place.id}>
          <button className={CLASSES.button} type="button" onClick={() => onSelect(place)}>
            {formatLocationHeader(place.name, place.region, place.country)}
          </button>
        </li>
      ))}
    </ul>
  );
}
