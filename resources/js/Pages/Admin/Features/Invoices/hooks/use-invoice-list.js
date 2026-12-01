import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import useDeleteConfirmation from "../../../Hooks/use-delete-confirmation";
import { deleteInvoice, getInvoices } from "../api/invoice-api";
import { router } from "@inertiajs/react";
import { route } from "ziggy-js";

export default function useInvoiceList() {
  const [invoices, setInvoices] = useState([]);
  const [filteredStatus, setFilteredStatus] = useState('all');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null)
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const deleteConfirmation = useDeleteConfirmation();

  const fetchInvoices = async (searchKeyword = "") => {
    setLoading(true);
    try {
      const data = await getInvoices(searchKeyword, filteredStatus);
      setInvoices(data)
    } catch (error) {
      console.error(
        "Error occured white fetching invoices.",
        error.response?.data || error
      );
      toast.error(
        error.response?.data?.message ||
        "Failed to fetch invoices."
      );
    } finally {
      setLoading(false);
    }
  }

  const handleDeleteInvoice = (invoice) => {
    if (!invoice) return;

    deleteConfirmation.requestConfirmation({
      title: `Are you sure you want to delete ${invoice?.schoolName}?`,
      description: "This action cannot be undone.",
      onConfirm: async () => {
        try {
          await deleteInvoice(invoice.id);
          toast.success("Invoice deleted successfully.");
          await fetchInvoices(search);
        } catch (error) {
          toast.error(error.message ?? "Failed to delete invoice.");
        }
      },
    });
  };

  const handleViewInvoice = (id) => {
    router.get(route("admin.invoices.view", id))
  }

  const handlePrintInvoice = (id) => {
    router.get(route("admin.invoices.invoice.print", id))
  }

  const handleCancelSelectInvoice = (id) => {
    setSelectedInvoiceId(null)
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchInvoices(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search, filteredStatus])

  return {
    invoices,
    selectedInvoiceId,
    loading,
    search,
    filteredStatus,
    setSearch,
    setFilteredStatus,
    handleViewInvoice,
    handlePrintInvoice,
    handleCancelSelectInvoice,
    handleDeleteInvoice,
  }
}
