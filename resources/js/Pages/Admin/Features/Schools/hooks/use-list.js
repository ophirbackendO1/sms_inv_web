import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import useDeleteConfirmation from "../../../Hooks/use-delete-confirmation";
import { all, destroy } from "../api/api";

export default function useList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const deleteConfirmation = useDeleteConfirmation();

  const fetchData = async (searchKeyword = "") => {
    setLoading(true);
    try {
      const res = await all(searchKeyword);
      setData(res)
    } catch (error) {
      console.error(
        "Error occured white fetching data.",
        error.response?.data || error
      );
      toast.error(
        error.response?.data?.message ||
        "Failed to fetch data."
      );
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = (data) => {
    if (!data) return;

    deleteConfirmation.requestConfirmation({
      title: `Are you sure you want to delete ${data.name}?`,
      description: "This action cannot be undone.",
      onConfirm: async () => {
        await destroy(data.id);
        toast.success("School deleted successfully.");
        await fetchData(search);
      },
    });
  };

  useEffect(() => {
    fetchData()
  }, [search])

  return {
    data,
    loading,
    search,
    refetch: fetchData,
    setSearch,
    handleDelete,
  }
}
