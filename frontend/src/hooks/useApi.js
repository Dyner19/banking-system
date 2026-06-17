import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

/**
 * Hook de chargement générique.
 * @param {string} endpoint - URL de l'API
 * @param {object} opts - { initialValue, deps, transform, silent }
 * @returns {{ data, loading, reload, setData }}
 */
export function useApi(endpoint, opts = {}) {
  const { initialValue = [], deps = [], transform, silent = false } = opts;
  const [data, setData] = useState(initialValue);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get(endpoint);
      setData(transform ? transform(res) : res);
    } catch {
      if (!silent) toast.error('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [endpoint]); // eslint-disable-line

  useEffect(() => { reload(); }, deps); // eslint-disable-line

  return { data, loading, setData, reload };
}
