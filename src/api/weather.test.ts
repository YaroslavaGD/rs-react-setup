import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather, searchLocations } from './weather';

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

describe('searchLocations / errors', () => {
  it('shows a custom message when the server answers with an error status', async () => {
    mockFetch({}, 500);

    await expect(searchLocations('Paris')).rejects.toThrow('Weather service error (HTTP 500).');
  });

  it('shows a custom message when the network is down', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(searchLocations('Paris')).rejects.toThrow(
      'Network error. Check your connection and try again.',
    );
  });

  it('shows a custom message when the answer is not valid JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>oops</html>')));

    await expect(searchLocations('Paris')).rejects.toThrow(
      'Unexpected response from the weather service.',
    );
  });

  it('keeps the original error of a cancelled request', async () => {
    const controller = new AbortController();
    controller.abort();

    const abortError = new DOMException('The operation was aborted.', 'AbortError');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortError));

    await expect(searchLocations('Paris', controller.signal)).rejects.toBe(abortError);
  });
});

describe('fetchCurrentWeather / result', () => {
  it('returns the weather in correct format and stamps the time of the answer', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1700000000000);

    mockFetch({
      current: {
        temperature_2m: 5.8,
        weather_code: 61,
        wind_speed_10m: 19.5,
      },
    });

    const weather = await fetchCurrentWeather(48.85, 2.35);

    expect(weather).toEqual({
      tempC: 5.8,
      code: 61,
      windSpeedKmh: 19.5,
      fetchedAt: 1700000000000,
    });
  });

  it('leaves the wind speed empty when the service does not send it', async () => {
    mockFetch({ current: { temperature_2m: 5.8, weather_code: 61 } });

    const weather = await fetchCurrentWeather(48.85, 2.35);

    expect(weather.windSpeedKmh).toBeUndefined();
  });
});

describe('fetchCurrentWeather / request', () => {
  it('asks for the given coordinates in metric units', async () => {
    const fetchMock = mockFetch({ current: { temperature_2m: 1, weather_code: 0 } });

    await fetchCurrentWeather(48.85, 2.35);

    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(`${url.origin}${url.pathname}`).toBe('https://api.open-meteo.com/v1/forecast');
    expect(url.searchParams.get('latitude')).toBe('48.85');
    expect(url.searchParams.get('longitude')).toBe('2.35');
    expect(url.searchParams.get('temperature_unit')).toBe('celsius');
    expect(url.searchParams.get('wind_speed_unit')).toBe('kmh');
  });
});

describe('fetchCurrentWeather / errors', () => {
  it('shows a message when the server answers with an error status', async () => {
    mockFetch({}, 503);

    await expect(fetchCurrentWeather(48.85, 2.35)).rejects.toThrow(
      'Weather service error (HTTP 503).',
    );
  });

  it.each([
    { field: 'temperature', current: { weather_code: 61 } },
    { field: 'weather code', current: { temperature_2m: 5.8 } },
  ])('shows a message when the $field is missing', async ({ current }) => {
    mockFetch({ current });

    await expect(fetchCurrentWeather(48.85, 2.35)).rejects.toThrow(
      'Unexpected response from the weather service.',
    );
  });

  it('shows a message when there is no current block at all', async () => {
    mockFetch({});

    await expect(fetchCurrentWeather(48.85, 2.35)).rejects.toThrow(
      'Unexpected response from the weather service.',
    );
  });
});
