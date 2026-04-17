import { useEffect, useRef, useState } from 'react';

export const useAsyncData = (loader, dependencies = [], options = {}) => {
  const { immediate = true, initialData = null } = options;
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);
  const loaderRef = useRef(loader);
  const dependencyKey = JSON.stringify(dependencies);

  useEffect(() => {
    loaderRef.current = loader;
  }, [loader]);

  useEffect(() => {
    if (!immediate) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await loaderRef.current();
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [dependencyKey, immediate, reloadToken]);

  return {
    data,
    loading,
    error,
    reload: () => setReloadToken((value) => value + 1),
    setData,
  };
};
