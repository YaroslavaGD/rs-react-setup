import { useState } from 'react';
import type { SavedLocation } from './types/weather';
import { MOCK_SAVED_LOCATIONS } from './mocks/savedLocations.mock';
import { SavedLocationItem } from './components/SavedLocationItem/SavedLocationItem';

export function App() {
  const [locations, _setLocations] = useState<SavedLocation[]>(MOCK_SAVED_LOCATIONS);

  return (
    <main className="app-shell">
      <h1>Weather Dashboard — start here</h1>
      <section aria-label="Saved locations">
        <ul className="saved-locations__list">
          {locations.map((location) => (
            <li key={location.id}>
              <SavedLocationItem location={location} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
