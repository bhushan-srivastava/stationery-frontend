import { useCallback, useEffect, useState } from "react";
import type { ApiError } from "../api/apiError";

export function useApi<T>(fetchFn: () => Promise<T>, autoLoad = true) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(autoLoad);
  const [error, setError] = useState<ApiError | null>(null);

  const execute = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await fetchFn();
      setData(result);

      return result;
    } catch (err) {
      setError(err as ApiError);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);

  useEffect(() => {
    if (autoLoad) {
      execute();
    }
  }, [autoLoad, execute]);

  return {
    data,
    setData,
    loading,
    error,
    refetch: execute,
  };
}
