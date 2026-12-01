import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { findPaymentById } from "../api/payment-api";

export default function usePaymentPrint(id) {
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    findPaymentById(id).then((data) => { if (active) setPayment(data); })
      .catch((error) => toast.error(error.message ?? "Failed to load receipt."))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  return { payment, loading };
}
