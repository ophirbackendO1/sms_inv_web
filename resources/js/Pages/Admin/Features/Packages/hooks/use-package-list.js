import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { all } from "../api/package-api";

export default function usePackageList() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchPackages = async (searchKeyword = "") => {
    setLoading(true);
    try {
      const data = await all(searchKeyword);
      setPackages(data)
    } catch (error) {
      console.error(
        "Error occured white fetching packages.",
        error.response?.data || error
      );
      toast.error(
        error.response?.data?.message ||
        "Failed to fetch packages."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPackages(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search])

  return {
    packages,
    loading,
    search,
    setSearch,
  }
}
