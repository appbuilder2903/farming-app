import { fetchMandiPrices } from "@/lib/api/mandi";
import type { MandiPrice } from "@/lib/api/mandi";
import { useCallback, useEffect, useRef, useState } from "react";

export interface MandiFilters {
  commodity: string;
  state: string;
}

interface MandiState {
  prices: MandiPrice[];
  loading: boolean;
  error: string | null;
  filters: MandiFilters;
  setFilters: (f: Partial<MandiFilters>) => void;
  refetch: () => void;
}

export function useMandiPrices(
  initialFilters?: Partial<MandiFilters>,
): MandiState {
  const [prices, setPrices] = useState<MandiPrice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<MandiFilters>({
    commodity: initialFilters?.commodity ?? "",
    state: initialFilters?.state ?? "",
  });
  const abortRef = useRef<AbortController | null>(null);
  // Track which filters have been loaded to avoid duplicate calls
  const loadedRef = useRef(false);

  const load = useCallback(async (f: MandiFilters) => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMandiPrices(
        f.commodity || undefined,
        f.state || undefined,
      );
      setPrices(data);
      if (data.length === 0) {
        setError(
          "No price data found. Try different filters or check back later.",
        );
      }
    } catch (e) {
      if (e instanceof Error && e.name !== "AbortError") {
        setError(e.message);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const setFilters = useCallback(
    (partial: Partial<MandiFilters>) => {
      setFiltersState((prev) => {
        const next = { ...prev, ...partial };
        void load(next);
        return next;
      });
    },
    [load],
  );

  const refetch = useCallback(() => void load(filters), [load, filters]);

  // Initial load — only run once on mount
  useEffect(() => {
    if (!loadedRef.current) {
      loadedRef.current = true;
      void load({
        commodity: initialFilters?.commodity ?? "",
        state: initialFilters?.state ?? "",
      });
    }
    return () => abortRef.current?.abort();
  }, [load, initialFilters?.commodity, initialFilters?.state]);

  return { prices, loading, error, filters, setFilters, refetch };
}
