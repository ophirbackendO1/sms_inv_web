import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getPayments } from "../api/payment-api";

export default function usePaymentList() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const records = await getPayments(search, status);
        if (active) setPayments(records);
      } catch (error) {
        toast.error(error.message ?? "Failed to fetch payments.");
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [search, status]);

  return { payments, loading, search, status, setSearch, setStatus };
}
