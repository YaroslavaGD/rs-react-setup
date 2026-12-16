import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

function renderSearchBar() {
  const onSearch = vi.fn();
  const onUnitsChange = vi.fn();

  render(
    <SearchBar
      units="metric"
      onUnitsChange={onUnitsChange}
      onSearch={onSearch}
      isSearching={false}
    />,
  );

  return { onSearch, onUnitsChange };
}

describe('SearchBar', () => {
  it('shows a hint and does not search when the field is empty', async () => {
    const { onSearch } = renderSearchBar();

    await userEvent.click(screen.getByRole('button', { name: /search/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a city name to search.');
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('searches with the trimmed text and the chosen units', async () => {
    const { onSearch } = renderSearchBar();

    await userEvent.type(screen.getByRole('textbox', { name: /city/iu }), '  Berlin ');
    await userEvent.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSearch).toHaveBeenCalledWith('Berlin', 'metric');
  });

  it('reports the units the user picks', async () => {
    const { onUnitsChange } = renderSearchBar();

    await userEvent.click(screen.getByRole('radio', { name: /imperial/iu }));

    expect(onUnitsChange).toHaveBeenCalledWith('imperial');
  });
});
