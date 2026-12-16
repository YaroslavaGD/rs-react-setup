import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('shows a hint and does not search when the field is empty', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} isSearching={false} />);

    await userEvent.click(screen.getByRole('button', { name: /search/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a city name to search.');
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('searches with the trimmed text and the default units', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} isSearching={false} />);

    await userEvent.type(screen.getByRole('textbox', { name: /city/iu }), '  Berlin ');
    await userEvent.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSearch).toHaveBeenCalledWith('Berlin', 'metric');
  });
});
