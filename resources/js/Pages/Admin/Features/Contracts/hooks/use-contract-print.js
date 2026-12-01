import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { show } from "../api/api";

export default function useContractPrint(id) {
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const fetchContract = async () => {
      if (!id) { setLoading(false); return; }
      setLoading(true);
      try {
        const data = await show(id);
        if (active) setContract(data ?? null);
      } catch (error) {
        console.error("Error fetching contract:", error);
        if (active) { toast.error("Failed to fetch contract."); setContract(null); }
      } finally { if (active) setLoading(false); }
    };
    fetchContract();
    return () => { active = false; };
  }, [id]);
  return { contract, loading };
}
