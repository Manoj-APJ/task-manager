import { useState, useEffect, useCallback, useRef } from 'react';
import { apiFetch } from '../api/client';

export const useApi = (endpointOrFetchFn, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Store options in a ref to avoid infinite re-render loops
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const execute = useCallback(async (customOptions = {}) => {
    if (!endpointOrFetchFn) return;
    setLoading(true);
    setError(null);

    try {
      let result;
      if (typeof endpointOrFetchFn === 'function') {
        result = await endpointOrFetchFn();
      } else {
        result = await apiFetch(endpointOrFetchFn, {
          ...optionsRef.current,
          ...customOptions
        });
      }
      setData(result);
      return result;
    } catch (err) {
      setError(err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpointOrFetchFn]);

  useEffect(() => {
    if (options.manual) return;
    execute();
  }, [execute, options.manual]);

  return {
    data,
    setData,
    loading,
    error,
    refetch: execute
  };
};
