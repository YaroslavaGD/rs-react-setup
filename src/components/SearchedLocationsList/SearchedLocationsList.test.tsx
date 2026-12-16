import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SearchedLocation } from '../../types/weather';
import { SearchedLocationsList } from './SearchedLocationsList';

const berlin: SearchedLocation = {
  id: '2950159',
  name: 'Berlin',
  region: 'State of Berlin',
  country: 'Germany',
  latitude: 52.52,
  longitude: 13.41,
};

const paris: SearchedLocation = {
  id: '2988507',
  name: 'Paris',
  country: 'France',
  latitude: 48.85,
  longitude: 2.35,
};

describe('SearchedLocationsList', () => {
  it('renders nothing when there are no places', () => {
    render(<SearchedLocationsList searchedLocations={[]} onSelect={vi.fn()} />);

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('passes the clicked place to onSelect', async () => {
    const onSelect = vi.fn();
    render(<SearchedLocationsList searchedLocations={[berlin, paris]} onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: /paris \/\/ france/iu }));

    expect(onSelect).toHaveBeenCalledWith(paris);
  });
});
