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

const weather = { tempC: 9, code: 65, fetchedAt: 1700000000000 };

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

describe('savedLocationsReducer / fetch lifecycle', () => {
  it('refetchStarted sets loading, keeps the old weather and clears the error', () => {
    const failed: SavedLocation = { ...paris, status: 'error', error: 'Network timeout', weather };

    const next = savedLocationsReducer([failed, newYork], { type: 'refetchStarted', id: paris.id });

    expect(next[0]).toEqual({ ...paris, status: 'loading', weather });
    expect(next[1]).toBe(newYork);
  });

  it('fetchSucceeded stores the weather and clears the error', () => {
    const loading: SavedLocation = { ...paris, status: 'loading', error: 'old error' };

    const next = savedLocationsReducer([loading], {
      type: 'fetchSucceeded',
      id: paris.id,
      weather,
    });

    expect(next[0]).toEqual({ ...paris, status: 'success', weather });
  });

  it('fetchFailed keeps the old weather and stores the error', () => {
    const loading: SavedLocation = { ...paris, status: 'loading', weather };

    const next = savedLocationsReducer([loading], {
      type: 'fetchFailed',
      id: paris.id,
      error: 'Network timeout',
    });

    expect(next[0]).toEqual({ ...paris, status: 'error', error: 'Network timeout', weather });
  });

  it('ignores events for the removed location while loading', () => {
    const state = [newYork];

    const next = savedLocationsReducer(state, { type: 'fetchSucceeded', id: paris.id, weather });

    expect(next).toBe(state);
  });
});
