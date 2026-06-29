import { useCallback, useEffect, useState } from 'react';
import { getApplicantApplications } from '../services/applications.service';
import type { ApplicantApplication } from '../types/application';

export function useApplicantApplications() {
  const [data, setData] = useState<ApplicantApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setData(await getApplicantApplications());
    } catch (loadError) {
      setData([]);
      setError(loadError instanceof Error ? loadError.message : 'Unable to load applications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}
