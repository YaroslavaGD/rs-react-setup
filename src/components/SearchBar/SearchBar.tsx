import { useId, useState, type SubmitEvent } from 'react';
import type { Units } from '../../types/weather';

const CLASSES = {
  search: 'search-bar',
  srOnly: 'sr-only',
};

interface SearchBarProps {
  onSearch: (query: string, units: Units) => void;
  isSearching: boolean;
  error?: string;
}

export function SearchBar({ onSearch, isSearching, error }: SearchBarProps) {
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    onSearch(trimmed, units);
  }
  return (
    <search>
      <form className={CLASSES.search} onSubmit={handleSubmit}>
        <label className={CLASSES.srOnly} htmlFor={inputId}>
          City
        </label>
        <input
          id={inputId}
          type="text"
          required
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search location [e.g. Berlin, Paris]"
        />

        <select
          aria-label="Units"
          value={units}
          onChange={(event) => setUnits(event.target.value === 'imperial' ? 'imperial' : 'metric')}
        >
          <option value="metric">Metric</option>
          <option value="imperial">Imperial</option>
        </select>

        <button type="submit">Search</button>

        {isSearching && <output>Searching...</output>}
        {error && <p role="alert">{error}</p>}
      </form>
    </search>
  );
}
