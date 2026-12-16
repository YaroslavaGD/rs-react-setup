import { useReducer } from 'react';
import { MOCK_SAVED_LOCATIONS } from './mocks/savedLocations.mock';
import { SavedLocations } from './components/SavedLocations/SavedLocations';
import { savedLocationsReducer } from './state/savedLocationsReducer';
import { SearchBar } from './components/SearchBar/SearchBar';
import { useLocationSearch } from './hooks/useLocationSearch';
import { SearchedLocationsList } from './components/SearchedLocationsList/SearchedLocationsList';
import { useCurrentResult } from './hooks/useCurrentResult';
import { CurrentResult } from './components/CurrentResult/CurrentResult';
import type { SavedLocation, Units } from './types/weather';
export function App() {
  const [locations, dispatch] = useReducer(savedLocationsReducer, MOCK_SAVED_LOCATIONS);
  const { search, status, error, searchedLocations, units, query } = useLocationSearch();
  const { selected, select, clear, retry } = useCurrentResult();

  const isEmpty = status === 'success' && searchedLocations.length === 0;
  const isSaved = selected !== undefined && locations.some((item) => item.id === selected.id);

  function handleSearch(nextQuery: string, nextUnits: Units) {
    clear();
    search(nextQuery, nextUnits);
  }

  function handleSave(location: SavedLocation) {
    dispatch({ type: 'added', location });
    clear();
  }

  return (
    <main className="app-shell">
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={handleSearch} isSearching={status === 'loading'} error={error} />
      {isEmpty && <output>No places found for “{query}”. Check the spelling.</output>}

      <SearchedLocationsList
        searchedLocations={searchedLocations}
        onSelect={(place) => select(place, units ?? 'metric')}
      />

      <div className="app-main">
        {selected && (
          <CurrentResult
            location={selected}
            isSaved={isSaved}
            onSave={handleSave}
            onRetry={retry}
            onDismiss={clear}
          />
        )}

        <SavedLocations locations={locations} dispatch={dispatch} />
      </div>
    </main>
  );
}
