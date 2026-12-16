import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { SavedLocation } from '../../types/weather';
import { SavedLocations } from './SavedLocations';

const baseLocations: SavedLocation[] = [
  {
    id: 'berlin-1',
    name: 'Berlin',
    region: 'State of Berlin',
    country: 'Germany',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    status: 'success',
    weather: {
      tempC: 12,
      code: 2,
      windSpeedKmh: 18,
      fetchedAt: 1700000000000,
    },
  },
  {
    id: 'tokyo-2',
    name: 'Tokyo',
    country: 'Japan',
    latitude: 35.68,
    longitude: 139.69,
    units: 'imperial',
    status: 'idle',
    weather: {
      tempC: 20,
      code: 0,
      windSpeedKmh: 10,
      fetchedAt: 1700000000000,
    },
  },
];

describe('SavedLocations', () => {
  it('renders empty state and hides list when locations array is empty', () => {
    render(<SavedLocations locations={[]} dispatch={vi.fn()} />);

    expect(
      screen.getByRole('heading', { name: /saved locations/iu, level: 2 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/no saved locations yet\. add a sector to track weather\./iu),
    ).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('renders a list for each saved location', () => {
    render(<SavedLocations locations={baseLocations} dispatch={vi.fn()} />);

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);

    expect(screen.getByText(/berlin \/\/ state of berlin, germany/iu)).toBeInTheDocument();
    expect(screen.getByText(/tokyo \/\/ japan/iu)).toBeInTheDocument();
    expect(
      screen.queryByText(/no saved locations yet\. add a sector to track weather\./iu),
    ).not.toBeInTheDocument();
  });

  it('sends the events of the matching card to dispatch', async () => {
    const dispatch = vi.fn();
    render(<SavedLocations locations={baseLocations} dispatch={dispatch} />);

    await userEvent.click(screen.getByRole('button', { name: /remove tokyo/iu }));
    await userEvent.click(screen.getByRole('button', { name: /refetch berlin/iu }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'removed', id: 'tokyo-2' });
    expect(dispatch).toHaveBeenCalledWith({ type: 'refetchStarted', id: 'berlin-1' });
  });
});
