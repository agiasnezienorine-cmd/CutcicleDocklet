import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '../types/api';
import { subscribeDomain, type StudioDomain } from '../services/api/refreshBus';

interface AsyncDataState<T> {
  data: T | null;
  isLoading: boolean;
  error: ApiError | null;
  refetch: () => void;
}

export function useAsyncData<T>(
  fetcher: () => Promise<T>,
  domains: StudioDomain[] = [],
): AsyncDataState<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);

    fetcher()
      .then((result) => {
        if (!active) return;
        setData(result);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const normalized: ApiError =
          typeof err === 'object' && err !== null && 'message' in err && 'status' in err
            ? (err as ApiError)
            : { status: 0, code: 'UNKNOWN_ERROR', message: 'Something went wrong while loading data.' };
        setError(normalized);
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetcher, reloadTick]);

  const domainsKey = domains.join(',');

  useEffect(() => {
    if (!domainsKey) return;
    const unsubs = domainsKey
      .split(',')
      .filter(Boolean)
      .map((domain) => subscribeDomain(domain as StudioDomain, refetch));

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, [domainsKey, refetch]);

  return { data, isLoading, error, refetch };
}
