import { useEffect } from "react";
import { router } from "@inertiajs/react";
import { route } from "ziggy-js";
import PageHeader from "../../Components/App/PageHeader";
import AdminLayout from "../../Layouts/AdminLayout";
import Card from "../../Components/Ui/Card";
import Button from "../../Components/Ui/Button";
import Input from "../../Components/Ui/Input";
import Textarea from "../../Components/Ui/Textarea";
import Select, { SelectOption } from "../../Components/Ui/Select";
import useBreadcurmbs from "../../Hooks/use-breadcrumbs";
import { formatCurrency, formatDate } from "../../lib/utils";
import { PAYMENT_METHODS } from "./api/payment-api";
import usePaymentForm from "./hooks/use-payment-form";

export default function Create({ invoiceId }) {
  const { setBreadcrumbs } = useBreadcurmbs();
  const form = usePaymentForm(invoiceId);
  const { context } = form;
  const invoice = context?.invoice;
  const school = context?.school;

  useEffect(() => {
    setBreadcrumbs([
      { label: "Invoices", href: "/admin/invoices" },
      { label: invoice?.invoice_number ?? "Invoice", href: invoice ? `/admin/invoices/${invoice.id}` : undefined },
      { label: "Make a Payment" },
    ]);
    return () => setBreadcrumbs([]);
  }, [invoice, setBreadcrumbs]);

  if (form.loading) return <p>Loading invoice…</p>;
  if (!invoice || !school) return <Card>Invoice or school information could not be found.</Card>;

  return <>
    <PageHeader title="Make a Payment" description={`Record a payment for invoice ${invoice.invoice_number}.`} />
    <form onSubmit={form.submit} className="mt-6 grid gap-5 xl:grid-cols-2">
      <Card title="Invoice Information" description="Confirm the invoice and school details before recording payment.">
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <ReadOnly label="Invoice Number" value={invoice.invoice_number} />
          <ReadOnly label="School Name" value={school.name} />
          <ReadOnly label="Invoice Date" value={formatDate(invoice.issued_at)} />
          <ReadOnly label="Due Date" value={formatDate(invoice.due_at)} />
          <ReadOnly label="Invoice Total" value={`${formatCurrency(context.summary.invoice_total)} MMK`} />
          <ReadOnly label="Previously Paid Amount" value={`${formatCurrency(context.summary.total_paid)} MMK`} />
          <ReadOnly label="Pending Payment Amount" value={`${formatCurrency(context.summary.pending_payment_amount)} MMK`} />
          <ReadOnly label="Outstanding Balance" value={`${formatCurrency(context.summary.outstanding_balance)} MMK`} />
        </div>
      </Card>

      <Card title="Payment Information" description="Enter the payment received and its reference details.">
        {form.outstanding <= 0 ? <p className="mt-5 rounded-lg bg-muted p-4 text-sm text-muted-foreground">This invoice has no outstanding balance.</p> : <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <FormField label="Payment Number"><Input value={form.paymentNumber} readOnly /></FormField>
          <FormField label="Payment Date" error={form.errors.payment_date}><Input type="date" value={form.paymentDate} onChange={(event) => form.setPaymentDate(event.target.value)} /></FormField>
          <FormField label="Payment Amount" error={form.errors.amount}><Input type="number" min="0.01" max={form.outstanding} step="0.01" value={form.amount} onChange={(event) => form.setAmount(event.target.value)} /></FormField>
          <FormField label="Payment Type"><Input value={form.paymentType.replaceAll("_", " ")} readOnly className="capitalize" /></FormField>
          <FormField label="Payment Method" error={form.errors.payment_method}><Select value={form.method} onChange={(event) => form.setMethod(event.target.value)}>{PAYMENT_METHODS.map((method) => <SelectOption key={method} value={method}>{method.replaceAll("_", " ")}</SelectOption>)}</Select></FormField>
          <FormField label="Payment Status"><Select value={form.status} onChange={(event) => form.setStatus(event.target.value)}><SelectOption value="completed">Completed</SelectOption><SelectOption value="pending">Pending</SelectOption></Select></FormField>
          <FormField label="Reference Number"><Input value={form.referenceNumber} onChange={(event) => form.setReferenceNumber(event.target.value)} placeholder="Optional transaction reference" /></FormField>
          <FormField label="Notes"><Textarea rows={2} value={form.notes} onChange={(event) => form.setNotes(event.target.value)} placeholder="Optional payment notes" /></FormField>
        </div>}
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.visit(route("admin.invoices.view", invoice.id))}>Cancel</Button>
          <Button type="submit" disabled={form.saving || form.outstanding <= 0}>{form.saving ? "Recording…" : "Record Payment"}</Button>
        </div>
      </Card>
    </form>
  </>;
}

function ReadOnly({ label, value }) { return <div className="space-y-1"><p className="text-xs font-medium text-muted-foreground">{label}</p><p className="min-h-10 rounded-lg border bg-muted/30 px-3 py-2 text-sm">{value || "—"}</p></div>; }
function FormField({ label, error, children }) { return <label className="block space-y-1"><span className="text-xs font-medium text-muted-foreground">{label}</span>{children}{error && <span className="block text-xs text-destructive">{error}</span>}</label>; }

Create.layout = (page) => <AdminLayout>{page}</AdminLayout>;
