import { useCallback, useEffect, useState } from 'react';
import {
  getAdminProgrammes,
  getPublishedProgrammeBySlug,
  getPublishedProgrammes,
} from '../services/programmes.service';
import type { Programme } from '../types/programme';

type AsyncState<T> = {
  data: T;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export function usePublishedProgrammes(): AsyncState<Programme[]> {
  const [data, setData] = useState<Programme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setData(await getPublishedProgrammes());
    } catch (loadError) {
      setData([]);
      setError(loadError instanceof Error ? loadError.message : 'Unable to load programmes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}

export function usePublishedProgramme(slug?: string): AsyncState<Programme | null> {
  const [data, setData] = useState<Programme | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!slug) {
      setData(null);
      setLoading(false);
      setError('Programme slug is missing.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      setData(await getPublishedProgrammeBySlug(slug));
    } catch (loadError) {
      setData(null);
      setError(loadError instanceof Error ? loadError.message : 'Unable to load programme.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}

export function useAdminProgrammes(): AsyncState<Programme[]> {
  const [data, setData] = useState<Programme[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setData(await getAdminProgrammes());
    } catch (loadError) {
      setData([]);
      setError(loadError instanceof Error ? loadError.message : 'Unable to load programmes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}
