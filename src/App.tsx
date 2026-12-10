import { useState } from 'react';
import type { SavedLocation } from './types/weather';
import { MOCK_SAVED_LOCATIONS } from './mocks/savedLocations.mock';
import { SavedLocations } from './components/SavedLocations/SavedLocations';

export function App() {
  const [locations, _setLocations] = useState<SavedLocation[]>(MOCK_SAVED_LOCATIONS);

  return (
    <main className="app-shell">
      <h1>Weather Dashboard — start here</h1>
      <SavedLocations locations={locations} />
    </main>
  );
}
