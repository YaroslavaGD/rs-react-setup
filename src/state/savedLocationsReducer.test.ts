import type { SavedLocation } from '../types/weather';
import { savedLocationsReducer } from './savedLocationsReducer';

const paris: SavedLocation = {
  id: '2988507',
  name: 'Paris',
  latitude: 48.85341,
  longitude: 2.3488,
  units: 'metric',
  status: 'idle',
};

const newYork: SavedLocation = {
  id: '5128581',
  name: 'New York',
  latitude: 40.71427,
  longitude: -74.00597,
  units: 'imperial',
  status: 'idle',
};

describe('savedLocationsReducer / added and removed', () => {
  it('adds a location', () => {
    const state = [paris];

    const next = savedLocationsReducer(state, { type: 'added', location: newYork });

    expect(next).toEqual([paris, newYork]);
    expect(state).toEqual([paris]);
  });

  it('ignores a location with an id that is already saved, even with different fields', () => {
    const state = [paris];

    const next = savedLocationsReducer(state, {
      type: 'added',
      location: { ...paris, units: 'imperial', name: 'Paris (renamed)' },
    });

    expect(next).toBe(state);
    expect(next[0].units).toBe('metric');
  });

  it('removes a location by id', () => {
    const next = savedLocationsReducer([paris, newYork], { type: 'removed', id: paris.id });

    expect(next).toEqual([newYork]);
  });

  it('ignores an unknown id on remove', () => {
    const state = [paris];
    const next = savedLocationsReducer(state, { type: 'removed', id: 'missing' });

    expect(next).toBe(state);
  });
});
