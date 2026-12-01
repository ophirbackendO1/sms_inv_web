import { useEffect, useState } from "react";
import { findInvoiceById } from "../api/invoice-api";
import { toast } from "react-toastify";

export default function useInvoiceDetail(id) {
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchInvoice = async () => {
    setLoading(true)
    try {
      const data = await findInvoiceById(id)
      setInvoice(data)
    } catch (error) {
      console.error(
        "Error occured white fetching invoice.",
        error.response?.data || error
      );
      toast.error(
        error.response?.data?.message ||
        "Failed to fetch invoice."
      );
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInvoice();
  }, [id])

  return {
    invoice,
    loading,
    refetch: fetchInvoice,
  }
}
