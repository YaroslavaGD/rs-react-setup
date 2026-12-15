import { useId, useState, type SubmitEvent } from 'react';
import type { Units } from '../../types/weather';
import './SearchBar.css';

const CLASSES = {
  search: 'search-bar',
  input: 'search-bar__input',
  units: 'search-bar__units',
  submit: 'search-bar__submit',
  status: 'search-bar__status',
  error: 'search-bar__error',
  srOnly: 'sr-only',
};

interface SearchBarProps {
  onSearch: (query: string, units: Units) => void;
  isSearching: boolean;
  error?: string;
}

interface UnitsSelectProps {
  value: Units;
  onChange: (units: Units) => void;
}

function UnitsSelect({ value, onChange }: UnitsSelectProps) {
  return (
    <select
      className={CLASSES.units}
      aria-label="Units"
      value={value}
      onChange={(event) => onChange(event.target.value === 'imperial' ? 'imperial' : 'metric')}
    >
      <option value="metric">Metric</option>
      <option value="imperial">Imperial</option>
    </select>
  );
}

interface SearchFeedbackProps {
  isSearching: boolean;
  message?: string;
}

function SearchFeedback({ isSearching, message }: SearchFeedbackProps) {
  return (
    <>
      {isSearching && <output className={CLASSES.status}>Searching...</output>}
      {message && (
        <p className={CLASSES.error} role="alert">
          {message}
        </p>
      )}
    </>
  );
}

export function SearchBar({ onSearch, isSearching, error }: SearchBarProps) {
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [hint, setHint] = useState<string>();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = query.trim();
    if (!trimmed) {
      setHint('Enter a city name to search.');
      return;
    }

    setHint(undefined);
    onSearch(trimmed, units);
  }

  return (
    <search>
      <form className={CLASSES.search} onSubmit={handleSubmit} noValidate>
        <label className={CLASSES.srOnly} htmlFor={inputId}>
          City
        </label>
        <input
          className={CLASSES.input}
          id={inputId}
          type="text"
          required
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setHint(undefined);
          }}
          placeholder="Search location [e.g. Berlin, Paris]"
        />

        <UnitsSelect value={units} onChange={setUnits} />

        <button className={CLASSES.submit} type="submit">
          Search
        </button>

        <SearchFeedback isSearching={isSearching} message={hint ?? error} />
      </form>
    </search>
  );
}
