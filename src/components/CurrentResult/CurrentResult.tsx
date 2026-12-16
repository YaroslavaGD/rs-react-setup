import type { SavedLocation } from '../../types/weather';
import { SavedLocationItem } from '../SavedLocationItem/SavedLocationItem';
import './CurrentResult.css';

const CLASSES = {
  block: 'current-result',
  hint: 'current-result__hint',
  save: 'current-result__save',
};

interface CurrentResultProps {
  location: SavedLocation;
  isSaved: boolean;
  onSave: (location: SavedLocation) => void;
  onRetry: () => void;
  onDismiss: () => void;
}

export function CurrentResult({
  location,
  isSaved,
  onSave,
  onRetry,
  onDismiss,
}: CurrentResultProps) {
  const canSave = location.status === 'success' && !isSaved;

  return (
    <section className={CLASSES.block} aria-label="Current result">
      <SavedLocationItem location={location} onRefetch={onRetry} onRemove={onDismiss} />

      {location.status === 'loading' && (
        <output className={CLASSES.hint}>Fetching weather...</output>
      )}
      {isSaved && <output className={CLASSES.hint}>Already in saved locations.</output>}
      <button
        className={CLASSES.save}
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
