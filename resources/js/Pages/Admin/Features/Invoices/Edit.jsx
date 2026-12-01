import { router } from "@inertiajs/react";
import { route } from "ziggy-js";
import AdminLayout from "../../Layouts/AdminLayout";
import useInvoiceDetail from "./hooks/use-invoice-detail";
import InvoiceFormModal from "./components/invoice-form-modal";
import { contracts } from "../../Database/contracts";

export default function Edit({ id }) {
  const { invoice, loading } = useInvoiceDetail(id);
  if (loading) return <p>Loading invoice…</p>;
  if (!invoice) return <p>No invoice was found.</p>;
  if (invoice.status === "paid") return <p>Paid invoices cannot be edited.</p>;
  const contract = contracts.find((item) => Number(item.id) === Number(invoice.contract_id));
  return <InvoiceFormModal open onClose={() => router.visit(route("admin.invoices.view", invoice.id))} mode="edit" invoice={invoice} contract={contract} school={invoice.school} onSaved={() => router.visit(route("admin.invoices.view", invoice.id))} />;
}

Edit.layout = (page) => <AdminLayout>{page}</AdminLayout>;
