import { useEffect, useState } from 'react';
import type { SearchedLocation, Status, Units } from '../types/weather';
import { searchLocations } from '../api/weather';

interface SearchRequest {
  query: string;
  units: Units;
}

interface SearchState {
  status: Status;
  searchedLocations: SearchedLocation[];
  error?: string;
}

const IDLE_STATE: SearchState = {
  status: 'idle',
  searchedLocations: [],
};

export function useLocationSearch() {
  const [request, setRequest] = useState<SearchRequest>();
  const [state, setState] = useState<SearchState>(IDLE_STATE);

  function search(query: string, units: Units) {
    setState({ status: 'loading', searchedLocations: [] });
    setRequest({ query, units });
  }

  useEffect(() => {
    const controller = new AbortController();

    async function run(query: string) {
      try {
        const foundLocations = await searchLocations(query, controller.signal);

        if (controller.signal.aborted) return;

        setState({ status: 'success', searchedLocations: foundLocations });
      } catch (caught) {
        if (controller.signal.aborted) return;

        const message = caught instanceof Error ? caught.message : 'Search failed.';
        setState({ status: 'error', searchedLocations: [], error: message });
      }
    }

    if (request) {
      void run(request.query);
    }

    return () => controller.abort();
  }, [request]);

  return { search, ...state, units: request?.units, query: request?.query };
}
