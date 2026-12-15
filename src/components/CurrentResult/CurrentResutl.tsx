import type { SavedLocation } from '../../types/weather';
import { SavedLocationItem } from '../SavedLocationItem/SavedLocationItem';

interface CurrentResultProps {
  location: SavedLocation;
  onSave: (location: SavedLocation) => void;
  onRetry: () => void;
  onDismiss: () => void;
}

export function CurrentResult({ location, onSave, onRetry, onDismiss }: CurrentResultProps) {
  const canSave = location.status === 'success';

  return (
    <section aria-label="Current result">
      <SavedLocationItem location={location} onRefetch={onRetry} onRemove={onDismiss} />

      {location.status === 'loading' && <output>Fetching weather...</output>}

      <button
        type="button"
        aria-disabled={!canSave}
        onClick={() => {
          if (canSave) onSave(location);
        }}
      >
        Save
      </button>
    </section>
  );
}
