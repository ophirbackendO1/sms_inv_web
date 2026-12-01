import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { route } from "ziggy-js";
import { BiPrinter } from "react-icons/bi";
import PageHeader from "../../Components/App/PageHeader";
import AdminLayout from "../../Layouts/AdminLayout";
import Card from "../../Components/Ui/Card";
import Button from "../../Components/Ui/Button";
import Select, { SelectOption } from "../../Components/Ui/Select";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import { formatCurrency, formatDate } from "../../lib/utils";
import usePaymentDetail from "./hooks/use-payment-detail";
import PaymentStatusBadge from "./components/payment-status-badge";
import { PAYMENT_STATUSES } from "./api/payment-api";

export default function View({ id }) {
  const { setBreadcrumbs } = useBreadcurmbs();
  const { payment, loading, saving, changeStatus } = usePaymentDetail(id);
  const [status, setStatus] = useState("");

  useEffect(() => { if (payment) setStatus(payment.status); }, [payment]);
  useEffect(() => {
    setBreadcrumbs([{ label: "Payments", href: "/admin/payments" }, { label: payment?.payment_number ?? "Payment" }]);
    return () => setBreadcrumbs([]);
  }, [payment, setBreadcrumbs]);

  if (loading) return <p>Loading payment…</p>;
  if (!payment) return <p>Payment was not found.</p>;

  const saveStatus = async () => {
    await changeStatus(status);
  };

  return <>
    <PageHeader title={payment.payment_number} description="Payment record and invoice balance details." />
    <div className="mt-6 space-y-5">
      <div className="flex items-center justify-end gap-2">
        <Button variant="outline" onClick={() => router.visit(route("admin.invoices.view", payment.invoice_id))}>View Invoice</Button>
        <Button icon={BiPrinter} onClick={() => router.visit(route("admin.payments.print", payment.id))}>Print Receipt</Button>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Payment Information" description="Payment method, reference, and status.">
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <Info label="Payment Number" value={payment.payment_number} />
            <Info label="Payment Date" value={formatDate(payment.payment_date)} />
            <Info label="Payment Method" value={payment.payment_method.replaceAll("_", " ")} />
            <Info label="Payment Type" value={payment.payment_type.replaceAll("_", " ")} />
            <Info label="Reference Number" value={payment.reference_number} />
            <div className="space-y-1"><dt className="text-xs font-medium text-muted-foreground">Payment Status</dt><dd><PaymentStatusBadge status={payment.status} /></dd></div>
            <div className="space-y-1 sm:col-span-2"><dt className="text-xs font-medium text-muted-foreground">Notes</dt><dd className="text-sm">{payment.notes || "—"}</dd></div>
          </dl>
          <div className="mt-5 flex items-end gap-2 border-t pt-4">
            <div className="w-56"><label htmlFor="payment-status" className="mb-1 block text-xs font-medium text-muted-foreground">Update Status</label><Select id="payment-status" value={status} onChange={(event) => setStatus(event.target.value)}>{PAYMENT_STATUSES.map((item) => <SelectOption key={item} value={item}>{item.replaceAll("_", " ")}</SelectOption>)}</Select></div>
            <Button variant="outline" disabled={saving || status === payment.status} onClick={saveStatus}>{saving ? "Saving…" : "Save Status"}</Button>
          </div>
        </Card>
        <Card title="School Information" description="School connected to the paid invoice.">
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <Info label="School Name" value={payment.school?.name} />
            <Info label="Contact Person" value={payment.school?.contact_person} />
            <Info label="Address" value={payment.school?.address} />
            <Info label="Email" value={payment.school?.email} />
            <Info label="Phone Number" value={payment.school?.phone_number} />
          </dl>
        </Card>
      </div>
      <Card title="Invoice Information" description="Payment summary calculated from the invoice's payment records.">
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Info label="Invoice Number" value={payment.invoice?.invoice_number} />
          <Info label="Invoice Date" value={formatDate(payment.invoice?.issued_at)} />
          <Info label="Due Date" value={formatDate(payment.invoice?.due_at)} />
          <Info label="Invoice Total" value={`${formatCurrency(payment.payment_summary.invoice_total)} MMK`} />
          <Info label="Previously Paid Amount" value={`${formatCurrency(payment.paid_before_payment)} MMK`} />
          <Info label="Current Payment Amount" value={`${formatCurrency(payment.current_payment_amount)} MMK`} />
          <Info label="Pending Payment Amount" value={`${formatCurrency(payment.payment_summary.pending_payment_amount)} MMK`} />
          <Info label="Remaining Balance" value={`${formatCurrency(payment.remaining_balance)} MMK`} />
        </div>
      </Card>
    </div>
  </>;
}

function Info({ label, value }) { return <div className="min-w-0 space-y-1"><dt className="text-xs font-medium text-muted-foreground">{label}</dt><dd className="break-words text-sm font-semibold capitalize">{value || "—"}</dd></div>; }
View.layout = (page) => <AdminLayout>{page}</AdminLayout>;
