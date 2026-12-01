import { useEffect, useState } from "react";
import { findInvoiceById } from "../api/invoice-api";
import { toast } from "react-toastify";

export default function useInvoicePrint(id) {
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoice = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const data = await findInvoiceById(id);

        setInvoice(data);
      } catch (error) {
        console.error("Error fetching invoice:", error);

        toast.error("Failed to fetch invoice.");
        setInvoice(null);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [id]);

  return {
    invoice,
    loading,
    setInvoice,
  };
}