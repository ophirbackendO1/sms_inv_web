import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getInventoryDashboard } from "../api/inventory-api";
import { DEFAULT_DASHBOARD_DATE } from "../libs/constants";

export default function useInventoryDashboard() {
  const [date, setDate] = useState(DEFAULT_DASHBOARD_DATE);
  const [categoryId, setCategoryId] = useState("all");
  const [dashboard, setDashboard] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getInventoryDashboard({ date, categoryId });
      setData(res);
      return res;
    } catch (error) {
      toast.error(error?.message || "Failed to load inventory overview.");
    } finally {
      setLoading(false);
    }
  }, [date, categoryId]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return {
    data,
    date,
    categoryId,
    loading,
    fetchDashboard,
  };
}
