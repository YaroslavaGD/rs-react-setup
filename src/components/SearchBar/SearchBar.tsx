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
  unit: 'search-bar__unit',
  unitLabel: 'search-bar__unit-label',
};

interface SearchBarProps {
  isSearching: boolean;
  units: Units;
  error?: string;
  onSearch: (query: string, units: Units) => void;
  onUnitsChange: (units: Units) => void;
}

const UNIT_OPTIONS: { value: Units; label: string }[] = [
  { value: 'metric', label: 'Metric' },
  { value: 'imperial', label: 'Imperial' },
];

interface UnitsToggleProps {
  value: Units;
  onChange: (units: Units) => void;
}

function UnitsToggle({ value, onChange }: UnitsToggleProps) {
  const groupName = useId();

  return (
    <fieldset className={CLASSES.units}>
      <legend className={CLASSES.srOnly}>Units</legend>
      {UNIT_OPTIONS.map((option) => (
        <label key={option.value} className={CLASSES.unit}>
          <input
            className={CLASSES.srOnly}
            type="radio"
            name={groupName}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span className={CLASSES.unitLabel}>{option.label}</span>
        </label>
      ))}
    </fieldset>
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

export function SearchBar({ isSearching, units, error, onSearch, onUnitsChange }: SearchBarProps) {
  const inputId = useId();
  const [query, setQuery] = useState('');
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

        <UnitsToggle value={units} onChange={onUnitsChange} />

        <button className={CLASSES.submit} type="submit">
          Search
        </button>

        <SearchFeedback isSearching={isSearching} message={hint ?? error} />
      </form>
    </search>
  );
}
