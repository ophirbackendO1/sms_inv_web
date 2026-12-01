import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getPricings, show } from "../api/package-api";

export default function usePackageDetail(id) {
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [pricings, setPricings] = useState([]);

  const fetchPackage = async () => {
    setLoading(true);
    setNotFound(false);
    setPkg(null);
    setPricings([]);

    try {
      const res = await show(Number(id));

      if (!res) {
        setNotFound(true);
        return;
      }

      const pkgPricings = await getPricings(Number(id));

      setPkg(res);
      setPricings(pkgPricings ?? []);
    } catch (error) {
      toast.error("Failed to fetch package.");
      console.log(error)
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackage();
  }, [id]);

  return {
    pkg,
    pricings,
    loading,
    notFound,
  };
}