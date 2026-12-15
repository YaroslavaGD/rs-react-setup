import { useReducer } from 'react';
import { MOCK_SAVED_LOCATIONS } from './mocks/savedLocations.mock';
import { SavedLocations } from './components/SavedLocations/SavedLocations';
import { savedLocationsReducer } from './state/savedLocationsReducer';
import { SearchBar } from './components/SearchBar/SearchBar';
export function App() {
  const [locations, dispatch] = useReducer(savedLocationsReducer, MOCK_SAVED_LOCATIONS);
  return (
    <main className="app-shell">
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={(query, units) => console.info(query, units)} isSearching={false} />
      <SavedLocations locations={locations} dispatch={dispatch} />
    </main>
  );
}
