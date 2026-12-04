import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

/**
 * Fetches and manages filter state for inventory report screens.
 */
export default function useInventoryReport({
  fetcher,
  initialFilters = {},
  errorMessage = "Failed to fetch report data.",
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(initialFilters);

  const fetcherRef = useRef(fetcher);
  const requestIdRef = useRef(0);
  fetcherRef.current = fetcher;

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const fetchReport = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    try {
      const res = await fetcherRef.current(filters);
      if (requestId === requestIdRef.current) {
        setData(res);
      }
      return res;
    } catch (error) {
      if (requestId === requestIdRef.current) {
        toast.error(error?.message || errorMessage);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [filters, errorMessage]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  return {
    data,
    loading,
    filters,
    setFilter,
    fetchReport,
  };
}
