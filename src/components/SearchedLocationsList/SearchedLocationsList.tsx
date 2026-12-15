import type { SearchedLocation } from '../../types/weather';
import { formatLocationHeader } from '../../utils/weatherFormat';

interface SearchedLocationsProps {
  searchedLocations: SearchedLocation[];
  onSelect: (place: SearchedLocation) => void;
}

export function SearchedLocationsList({ searchedLocations, onSelect }: SearchedLocationsProps) {
  if (searchedLocations.length === 0) {
    return null;
  }

  return (
    <ul aria-label="Found places">
      {searchedLocations.map((place) => (
        <li key={place.id}>
          <button type="button" onClick={() => onSelect(place)}>
            {formatLocationHeader(place.name, place.region, place.country)}
          </button>
        </li>
      ))}
    </ul>
  );
}
