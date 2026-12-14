import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchLocations } from './weather';

function mockFetch(body: unknown, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('searchLocations / results', () => {
  it('returns the found places in the right format', async () => {
    mockFetch({
      results: [
        {
          id: 2988507,
          name: 'Paris',
          latitude: 48.85341,
          longitude: 2.3488,
          admin1: 'Île-de-France',
          country: 'France',
        },
      ],
    });
    const places = await searchLocations('Paris');

    expect(places).toEqual([
      {
        id: '2988507',
        name: 'Paris',
        region: 'Île-de-France',
        country: 'France',
        latitude: 48.85341,
        longitude: 2.3488,
      },
    ]);
  });

  it('returns an empty list when nothing is found', async () => {
    mockFetch({ generationtime_ms: 0.2 });
    const places = await searchLocations('qwertyasd');

    expect(places).toEqual([]);
  });

  it('does not call the network when the query is blank', async () => {
    const fetchMock = mockFetch({});
    const places = await searchLocations('  ');

    expect(places).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('searchLocations / request', () => {
  it('asks the geocoding service for five English results for the trimmed query', async () => {
    const fetchMock = mockFetch({});
    await searchLocations('  Paris  ');

    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(`${url.origin}${url.pathname}`).toBe('https://geocoding-api.open-meteo.com/v1/search');
    expect(url.searchParams.get('name')).toBe('Paris');
    expect(url.searchParams.get('count')).toBe('5');
    expect(url.searchParams.get('language')).toBe('en');
  });
});
