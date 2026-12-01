import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { show } from "../api/api";

export default function useSchoolDetail(id) {
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const fetchSchool = async () => {
    setLoading(true)
    try {
      const res = await show(Number(id))
      if (res) {
        setSchool(res)
      } else {
        setNotFound(true)
      }
    } catch (error) {
      toast.error("Failed to fetch school.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSchool();
  }, [id]);

  return {
    school,
    loading,
    notFound,
  };
}
