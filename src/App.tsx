import { useState } from 'react';
import { SavedLocations } from './components/SavedLocations/SavedLocations';
import { SearchBar } from './components/SearchBar/SearchBar';
import { useLocationSearch } from './hooks/useLocationSearch';
import { SearchedLocationsList } from './components/SearchedLocationsList/SearchedLocationsList';
import { useCurrentResult } from './hooks/useCurrentResult';
import { CurrentResult } from './components/CurrentResult/CurrentResult';
import type { Units } from './types/weather';
import { useSavedLocations } from './hooks/useSavedLocations';
import { Header } from './components/header/Header';
import { Footer } from './components/footer/Footer';
export function App() {
  const { search, status, error, searchedLocations, query } = useLocationSearch();
  const { selected, select, clear, retry } = useCurrentResult();
  const [units, setUnits] = useState<Units>('metric');
  const current = selected && { ...selected, units };

  const isEmpty = status === 'success' && searchedLocations.length === 0;

  const { locations, dispatch, isSaved, willReplace, save } = useSavedLocations(current, clear);

  function handleSearch(nextQuery: string, nextUnits: Units) {
    clear();
    search(nextQuery, nextUnits);
  }

  return (
    <main className="app-shell">
      <Header />
      <SearchBar
        units={units}
        isSearching={status === 'loading'}
        error={error}
        onSearch={handleSearch}
        onUnitsChange={setUnits}
      />
      {isEmpty && <output>No places found for “{query}”. Check the spelling.</output>}

      <SearchedLocationsList
        searchedLocations={searchedLocations}
        onSelect={(place) => select(place, units)}
      />

      <div className="app-main">
        {current && (
          <CurrentResult
            location={current}
            willReplace={willReplace}
            isSaved={isSaved}
            onSave={save}
            onRetry={retry}
            onDismiss={clear}
          />
        )}

        <SavedLocations locations={locations} dispatch={dispatch} />
      </div>
      <Footer />
    </main>
  );
}
