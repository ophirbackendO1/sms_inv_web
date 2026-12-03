import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import useDeleteConfirmation from "../../../Hooks/use-delete-confirmation";

export default function useInventoryList({
  fetcher,
  deleter,
  getDeleteLabel = (item) => item?.name ?? "this item",
  getDeleteTitle,
  deleteDescription = "This action cannot be undone.",
  deleteSuccessMessage = "Deleted successfully.",
  initialFilters = {},
}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const deleteConfirmation = useDeleteConfirmation();

  const fetcherRef = useRef(fetcher);
  const deleterRef = useRef(deleter);
  const deleteLabelRef = useRef(getDeleteLabel);
  const deleteTitleRef = useRef(getDeleteTitle);

  fetcherRef.current = fetcher;
  deleterRef.current = deleter;
  deleteLabelRef.current = getDeleteLabel;
  deleteTitleRef.current = getDeleteTitle;

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetcherRef.current({ search, ...filters });
      setData(res);
      return res;
    } catch (error) {
      toast.error(error?.message || "Failed to fetch inventory data.");
    } finally {
      setLoading(false);
    }
  }, [search, filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = useCallback(
    (item) => {
      if (!item || !deleterRef.current) return;
      deleteConfirmation.requestConfirmation({
        title: deleteTitleRef.current
          ? deleteTitleRef.current(item)
          : `Are you sure you want to delete ${deleteLabelRef.current(item)}?`,
        description: deleteDescription,
        onConfirm: async () => {
          try {
            await deleterRef.current(item.id);
            toast.success(deleteSuccessMessage);
            await fetchData();
          } catch (error) {
            toast.error(error?.message || "Failed to delete item.");
          }
        },
      });
    },
    [deleteConfirmation, deleteDescription, deleteSuccessMessage, fetchData]
  );

  return {
    data,
    loading,
    search,
    setSearch,
    filters,
    setFilter,
    fetchData,
    handleDelete,
  };
}
