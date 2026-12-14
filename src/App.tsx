import { useReducer } from 'react';
import { MOCK_SAVED_LOCATIONS } from './mocks/savedLocations.mock';
import { SavedLocations } from './components/SavedLocations/SavedLocations';
import { savedLocationsReducer } from './state/savedLocationsReducer';

function noop(): void {}
export function App() {
  const [locations, dispatch] = useReducer(savedLocationsReducer, MOCK_SAVED_LOCATIONS);
  return (
    <main className="app-shell">
      <h1>Weather Dashboard — start here</h1>
      <SavedLocations
        locations={locations}
        onRefetch={noop}
        onRemove={(id) => dispatch({ type: 'removed', id })}
      />
    </main>
  );
}
