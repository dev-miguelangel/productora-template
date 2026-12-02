"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getDataProvider, type DataProvider } from "@/lib/data";
import { DEMO_CHANGE_EVENT } from "@/lib/data/events";
import { isDemoMode } from "@/lib/mode";

interface Options<T> {
  /** Datos ya renderizados en el servidor. */
  initial?: T;
  /** Volver a cargar al montar aunque haya `initial`. Por defecto: solo en prototipo. */
  refetchOnMount?: boolean;
}

export interface DataState<T> {
  data: T | undefined;
  error: Error | null;
  loading: boolean;
  reload: () => Promise<void>;
}

/**
 * Carga datos desde el provider activo. En modo prototipo también escucha
 * los cambios de localStorage (otra pestaña o el propio admin).
 */
export function useData<T>(
  load: (provider: DataProvider) => Promise<T>,
  { initial, refetchOnMount = isDemoMode }: Options<T> = {},
): DataState<T> {
  const [data, setData] = useState<T | undefined>(initial);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(initial === undefined);
  const loadRef = useRef(load);

  useEffect(() => {
    loadRef.current = load;
  });

  const reload = useCallback(async () => {
    try {
      const provider = await getDataProvider();
      setData(await loadRef.current(provider));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, []);

  const shouldLoadOnMount = initial === undefined || refetchOnMount;

  useEffect(() => {
    if (shouldLoadOnMount) void reload();
    if (!isDemoMode) return;
    const onChange = () => void reload();
    window.addEventListener(DEMO_CHANGE_EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(DEMO_CHANGE_EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [reload, shouldLoadOnMount]);

  return { data, error, loading, reload };
}
