import { useCallback, useEffect, useState } from 'react';
import {
  getAdmissionsApplications,
  type AdmissionsFilters,
} from '../services/admissions.service';
import type { AdmissionsApplication } from '../types/application';

export function useAdmissionsApplications(filters: AdmissionsFilters) {
  const [data, setData] = useState<AdmissionsApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setData(await getAdmissionsApplications(filters));
    } catch (loadError) {
      setData([]);
      setError(loadError instanceof Error ? loadError.message : 'Unable to load applications.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}
