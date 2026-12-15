import { useReducer } from 'react';
import { MOCK_SAVED_LOCATIONS } from './mocks/savedLocations.mock';
import { SavedLocations } from './components/SavedLocations/SavedLocations';
import { savedLocationsReducer } from './state/savedLocationsReducer';
import { SearchBar } from './components/SearchBar/SearchBar';
import { useLocationSearch } from './hooks/useLocationSearch';
import { SearchedLocationsList } from './components/SearchedLocationsList/SearchedLocationsList';
export function App() {
  const [locations, dispatch] = useReducer(savedLocationsReducer, MOCK_SAVED_LOCATIONS);
  const { search, status, error, searchedLocations } = useLocationSearch();
  return (
    <main className="app-shell">
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={search} isSearching={status === 'loading'} error={error} />
      <SearchedLocationsList
        searchedLocations={searchedLocations}
        onSelect={(place) => console.info(place)}
      />
      <SavedLocations locations={locations} dispatch={dispatch} />
    </main>
  );
}
