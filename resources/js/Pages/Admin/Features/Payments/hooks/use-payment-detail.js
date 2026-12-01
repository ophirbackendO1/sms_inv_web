import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { findPaymentById, updatePaymentStatus } from "../api/payment-api";

export default function usePaymentDetail(id) {
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const fetchPayment = useCallback(async () => {
    setLoading(true);
    try {
      const data = await findPaymentById(id);
      setPayment(data);
    } catch (error) {
      toast.error(error.message ?? "Failed to fetch payment.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchPayment(); }, [fetchPayment]);

  const changeStatus = async (status) => {
    if (!payment || status === payment.status) return;
    setSaving(true);
    try {
      const data = await updatePaymentStatus(payment.id, status);
      setPayment(data);
      toast.success("Payment status updated.");
    } catch (error) {
      toast.error(error.message ?? "Failed to update payment status.");
    } finally {
      setSaving(false);
    }
  };

  return { payment, loading, saving, changeStatus, refetch: fetchPayment };
}
