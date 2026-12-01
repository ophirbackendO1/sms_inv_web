import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import Modal from "../../../Components/Ui/Modal";
import Input from "../../../Components/Ui/Input";
import Button from "../../../Components/Ui/Button";
import { schools } from "../../../Database/schools";
import { buildContractInvoiceItem, createInvoice, getBillingPeriod, nextInvoiceId, updateInvoice } from "../api/invoice-api";
import { formatCurrency } from "../../../lib/utils";

const billingDate = (record, contract) => {
  if (!record || !contract) return new Date().toISOString().slice(0, 10);
  const { year, monthIndex } = getBillingPeriod(record, contract);
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-01`;
};
const addDays = (date, days) => {
  const result = new Date(`${date}T00:00:00`);
  result.setDate(result.getDate() + days);
  return result.toISOString().slice(0, 10);
};
const NO_BILLING_HISTORIES = [];

export default function InvoiceFormModal({ open, onClose, mode = "create", invoice = null, billingHistories: selectedBillingHistories = NO_BILLING_HISTORIES, contract = null, school: initialSchool = null, onSaved }) {
  const schoolId = invoice?.school_id ?? initialSchool?.id ?? contract?.school_id ?? "";
  const [invoiceDate, setInvoiceDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [discount, setDiscount] = useState("0");
  const [items, setItems] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState("");

  useEffect(() => {
    if (!open) return;
    const existingItems = invoice?.items?.length ? invoice.items.map((item) => ({
      description: item.description ?? "School software access",
      quantity: Number(item.quantity ?? 1),
      unit_price: Number(item.unit_price ?? item.total_price ?? 0),
      amount: Number(item.amount ?? item.total_price ?? (Number(item.quantity ?? 1) * Number(item.unit_price ?? 0))),
    })) : null;
    const primaryHistory = selectedBillingHistories[0];
    const initialDate = invoice?.issued_at ?? billingDate(primaryHistory, contract);
    setInvoiceDate(initialDate);
    setDueDate(invoice?.due_at ?? addDays(initialDate, 7));
    setDiscount(String(invoice?.discount_amount ?? 0));
    setItems(existingItems ?? selectedBillingHistories.map((history) => buildContractInvoiceItem(history, contract)));
    setInvoiceNumber(invoice?.invoice_number ?? `INV-${initialDate.slice(0, 4)}-${String(nextInvoiceId()).padStart(4, "0")}`);
    setErrors({});
  }, [open, invoice, selectedBillingHistories, contract, initialSchool]);

  const school = schools.find((item) => Number(item.id) === Number(schoolId)) ?? null;
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + Number(item.amount ?? item.total_price ?? 0), 0), [items]);
  const discountAmount = Math.min(Math.max(Number(discount) || 0, 0), subtotal);
  const total = subtotal - discountAmount;

  const changeInvoiceDate = (value) => {
    setInvoiceDate(value);
    if (mode === "create" && value) setInvoiceNumber(`INV-${value.slice(0, 4)}-${String(nextInvoiceId()).padStart(4, "0")}`);
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!schoolId) nextErrors.school_id = "The billing record has no school.";
    if (!invoiceDate) nextErrors.issued_at = "Invoice date is required.";
    if (!dueDate || dueDate < invoiceDate) nextErrors.due_at = "Due date must be on or after invoice date.";
    if (!items.length) nextErrors.items = "At least one billing period is required.";
    if (Object.keys(nextErrors).length) { setErrors(nextErrors); return; }

    setSaving(true);
    try {
      const payload = {
        school_id: Number(schoolId),
        billing_history_ids: mode === "edit" ? invoice.billing_history_ids ?? (invoice.billing_history_id ? [invoice.billing_history_id] : []) : selectedBillingHistories.map((item) => item.id),
        billing_history_id: mode === "edit" ? invoice.billing_history_id : selectedBillingHistories.length === 1 ? selectedBillingHistories[0].id : null,
        contract_id: mode === "edit" ? invoice.contract_id : contract?.id ?? null,
        billing_month: mode === "edit" ? invoice.billing_month : selectedBillingHistories.length === 1 ? selectedBillingHistories[0].month : null,
        billing_months: mode === "edit" ? invoice.billing_months : selectedBillingHistories.map((item) => item.month),
        contract_start_date: mode === "edit" ? invoice.contract_start_date : contract?.start_date ?? null,
        contract_end_date: mode === "edit" ? invoice.contract_end_date : contract?.end_date ?? null,
        invoice_number: mode === "edit" ? invoice.invoice_number : invoiceNumber,
        issued_at: invoiceDate,
        due_at: dueDate,
        discount_amount: discountAmount,
        tax_amount: Number(invoice?.tax_amount ?? 0),
        total_amount: total,
        status: invoice?.status ?? "unpaid",
      };
      const id = mode === "edit" ? (await updateInvoice(invoice.id, payload), invoice.id) : await createInvoice(payload);
      toast.success(mode === "edit" ? "Invoice updated." : "Invoice generated.");
      onSaved?.(id);
      onClose();
    } catch (error) {
      toast.error(error.message ?? "Failed to save invoice.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} size="xl" title={mode === "edit" ? "Edit Invoice" : "Generate Invoice"} description="Review the school and contract details, then confirm the invoice items and pricing." footer={<><Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancel</Button><Button type="submit" form="invoice-form" disabled={saving}>{saving ? "Saving…" : mode === "edit" ? "Save Changes" : "Generate Invoice"}</Button></>}>
      <form id="invoice-form" onSubmit={submit} className="space-y-6">
        <section className="space-y-3">
          <h3 className="font-semibold">School Information</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <ReadOnly label="School Name" value={school?.name} />
            <ReadOnly label="School Address" value={school?.address} />
            <ReadOnly label="Contact Person" value={school?.contact_person} />
            <ReadOnly label="Phone Number" value={school?.phone_number} />
          </div>
        </section>
        {(contract || invoice?.contract_id) && <section className="space-y-3">
          <h3 className="font-semibold">Contract Information</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <ReadOnly label="Contract Number" value={`#${contract?.id ?? invoice?.contract_id}`} />
            <ReadOnly label="Billing Month(s)" value={items.map((item) => item.description.replace(/^.* - /, "")).join(", ")} />
            <ReadOnly label="Contract Start Date" value={contract?.start_date ?? invoice?.contract_start_date} />
            <ReadOnly label="Contract End Date" value={contract?.end_date ?? invoice?.contract_end_date} />
          </div>
        </section>}
        <section className="space-y-3">
          <h3 className="font-semibold">Invoice Information</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <ReadOnly label="Invoice Number" value={invoiceNumber} />
            <LabeledInput label="Invoice Date" type="date" value={invoiceDate} error={errors.issued_at} onChange={(event) => changeInvoiceDate(event.target.value)} />
            <LabeledInput label="Due Date" type="date" value={dueDate} error={errors.due_at} onChange={(event) => setDueDate(event.target.value)} />
          </div>
        </section>
        <section className="space-y-3">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Invoice Items</h3></div>
          {errors.items && <p className="text-xs text-destructive">{errors.items}</p>}
          {items.map((item, index) => <div key={index} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[minmax(0,2fr)_90px_130px_150px]">
            <ReadOnly label="Description" value={item.description} />
            <ReadOnly label="Quantity" value={Number(item.quantity).toLocaleString()} />
            <ReadOnly label="Unit Price" value={`${formatCurrency(item.unit_price)} MMK`} />
            <ReadOnly label="Amount" value={`${formatCurrency(item.amount ?? item.total_price)} MMK`} />
          </div>)}
          <div className="grid gap-3 sm:grid-cols-[1fr_260px]">
            <LabeledInput label="Invoice Discount" type="number" min="0" value={discount} onChange={(event) => setDiscount(event.target.value)} />
            <div className="space-y-2 rounded-lg bg-muted/40 p-3 text-sm"><Summary label="Subtotal" value={subtotal} /><div className="flex items-center justify-between gap-3"><span>Discount Amount</span><span>{formatCurrency(discountAmount)} MMK</span></div><div className="flex items-center justify-between border-t pt-2 font-semibold"><span>Total Amount</span><span>{formatCurrency(total)} MMK</span></div></div>
          </div>
        </section>
      </form>
    </Modal>
  );
}

function ReadOnly({ label, value }) { return <div className="space-y-1"><p className="text-xs font-medium text-muted-foreground">{label}</p><p className="min-h-10 rounded-lg border bg-muted/30 px-3 py-2 text-sm">{value || "—"}</p></div>; }
function LabeledInput({ label, error, ...props }) { return <label className="block space-y-1"><span className="text-xs font-medium text-muted-foreground">{label}</span><Input {...props} error={error} /></label>; }
function Summary({ label, value }) { return <div className="flex items-center justify-between"><span>{label}</span><span>{formatCurrency(value)} MMK</span></div>; }
