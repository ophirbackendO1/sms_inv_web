import { payments } from "../../../Database/payments";
import { invoices } from "../../../Database/invoices";
import { billingHistories } from "../../../Database/billing_histories";
import { schools } from "../../../Database/schools";

export const PAYMENT_METHODS = ["cash", "bank_transfer", "mobile_wallet", "cheque", "other"];
export const PAYMENT_STATUSES = ["pending", "completed", "failed", "cancelled", "refunded"];

const delay = () => new Promise((resolve) => setTimeout(resolve, 150));
const localDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const getInvoice = (invoiceId) => invoices.find((item) => Number(item.id) === Number(invoiceId));
const getSchool = (invoice) => schools.find((item) => Number(item.id) === Number(invoice?.school_id));
export const nextPaymentNumber = () => `PAY-${String(payments.reduce((max, payment) => Math.max(max, Number(payment.id) || 0), 0) + 1).padStart(6, "0")}`;
const getLinkedHistoryIds = (invoice) => invoice?.billing_history_ids?.map(Number)
  ?? (invoice?.billing_history_id ? [Number(invoice.billing_history_id)] : []);
const occurredBefore = (left, right) => String(left.payment_date).localeCompare(String(right.payment_date)) < 0
  || (String(left.payment_date) === String(right.payment_date) && Number(left.id) < Number(right.id));

export function getInvoicePaymentSummary(invoiceId) {
  const invoice = getInvoice(invoiceId);
  if (!invoice) return null;
  const records = payments.filter((item) => Number(item.invoice_id) === Number(invoiceId));
  const totalPaid = records.filter((item) => item.status === "completed").reduce((sum, item) => sum + Number(item.amount), 0);
  const pendingAmount = records.filter((item) => item.status === "pending").reduce((sum, item) => sum + Number(item.amount), 0);
  const invoiceTotal = Number(invoice.total_amount ?? 0);
  const outstandingBalance = Math.max(invoiceTotal - totalPaid, 0);
  const status = totalPaid >= invoiceTotal && invoiceTotal > 0
    ? "paid"
    : totalPaid > 0
      ? "partially_paid"
      : invoice.due_at < localDate() ? "overdue" : "unpaid";
  return { invoice_total: invoiceTotal, total_paid: totalPaid, pending_payment_amount: pendingAmount, outstanding_balance: outstandingBalance, payment_count: records.length, status };
}

export function syncInvoicePaymentStatus(invoiceId) {
  const invoice = getInvoice(invoiceId);
  if (!invoice) return null;
  const summary = getInvoicePaymentSummary(invoiceId);
  invoice.status = summary.status;
  const billingStatus = summary.status === "paid" ? "paid" : summary.status === "partially_paid" ? "partially_paid" : "unpaid";
  getLinkedHistoryIds(invoice).forEach((historyId) => {
    const history = billingHistories.find((item) => Number(item.id) === historyId);
    if (history) history.status = billingStatus;
  });
  return summary;
}

function withPaymentRelations(payment) {
  const invoice = getInvoice(payment.invoice_id);
  const school = getSchool(invoice);
  const summary = getInvoicePaymentSummary(payment.invoice_id);
  const paidBefore = payments
    .filter((item) => Number(item.invoice_id) === Number(payment.invoice_id) && item.status === "completed" && occurredBefore(item, payment))
    .reduce((sum, item) => sum + Number(item.amount), 0);
  return {
    ...payment,
    invoice,
    school,
    schoolName: school?.name ?? "",
    paid_before_payment: paidBefore,
    current_payment_amount: Number(payment.amount),
    remaining_balance: Math.max(summary.invoice_total - paidBefore - (payment.status === "completed" ? Number(payment.amount) : 0), 0),
    payment_summary: summary,
  };
}

export async function getPayments(search = "", status = "all") {
  await delay();
  invoices.forEach((invoice) => syncInvoicePaymentStatus(invoice.id));
  const keyword = String(search).toLowerCase();
  return payments.map(withPaymentRelations)
    .filter((payment) => [payment.payment_number, payment.invoice?.invoice_number, payment.schoolName, payment.payment_method]
      .some((value) => String(value ?? "").toLowerCase().includes(keyword)))
    .filter((payment) => status === "all" || payment.status === status);
}

export async function getInvoicePayments(invoiceId) {
  await delay();
  syncInvoicePaymentStatus(invoiceId);
  return payments
    .filter((item) => Number(item.invoice_id) === Number(invoiceId))
    .sort((left, right) => String(left.payment_date).localeCompare(String(right.payment_date)) || Number(left.id) - Number(right.id))
    .map(withPaymentRelations);
}

export async function findPaymentById(id) {
  await delay();
  const payment = payments.find((item) => Number(item.id) === Number(id));
  if (!payment) return null;
  syncInvoicePaymentStatus(payment.invoice_id);
  return withPaymentRelations(payment);
}

export async function getPaymentFormContext(invoiceId) {
  await delay();
  const invoice = getInvoice(invoiceId);
  if (!invoice) return null;
  syncInvoicePaymentStatus(invoice.id);
  const summary = getInvoicePaymentSummary(invoice.id);
  return { invoice, school: getSchool(invoice), summary };
}

export async function createPayment(data) {
  await delay();
  const invoice = getInvoice(data.invoice_id);
  if (!invoice) throw new Error("Invoice not found.");
  const summary = getInvoicePaymentSummary(invoice.id);
  const amount = Number(data.amount);
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Payment amount must be greater than zero.");
  if (amount > summary.outstanding_balance) throw new Error("Payment amount cannot exceed the outstanding balance.");
  if (!PAYMENT_METHODS.includes(data.payment_method)) throw new Error("Choose a valid payment method.");
  if (!data.payment_date) throw new Error("Payment date is required.");
  const status = data.status ?? "completed";
  if (!["pending", "completed"].includes(status)) throw new Error("New payments must be pending or completed.");
  if (status === "completed" && summary.total_paid + amount > summary.invoice_total) {
    throw new Error("Completed payments cannot exceed the invoice total.");
  }
  const id = payments.reduce((max, payment) => Math.max(max, Number(payment.id) || 0), 0) + 1;
  const payment = {
    id,
    invoice_id: Number(invoice.id),
    payment_number: nextPaymentNumber(),
    amount,
    payment_method: data.payment_method,
    payment_type: amount >= summary.outstanding_balance ? "full_payment" : "partial_payment",
    reference_number: data.reference_number?.trim() || null,
    payment_date: data.payment_date,
    notes: data.notes?.trim() || "",
    status,
    created_at: `${localDate()} ${new Date().toTimeString().slice(0, 8)}`,
    updated_at: `${localDate()} ${new Date().toTimeString().slice(0, 8)}`,
  };
  if (payments.some((item) => item.payment_number === payment.payment_number)) throw new Error("Payment number already exists.");
  payments.push(payment);
  syncInvoicePaymentStatus(invoice.id);
  return payment.id;
}

export async function updatePaymentStatus(id, status) {
  await delay();
  if (!PAYMENT_STATUSES.includes(status)) throw new Error("Choose a valid payment status.");
  const payment = payments.find((item) => Number(item.id) === Number(id));
  if (!payment) throw new Error("Payment not found.");
  const summary = getInvoicePaymentSummary(payment.invoice_id);
  if (status === "completed") {
    const completedOther = payments
      .filter((item) => Number(item.invoice_id) === Number(payment.invoice_id) && Number(item.id) !== Number(payment.id) && item.status === "completed")
      .reduce((sum, item) => sum + Number(item.amount), 0);
    if (completedOther + Number(payment.amount) > summary.invoice_total) {
      throw new Error("This payment would exceed the invoice total.");
    }
  }
  payment.status = status;
  payment.updated_at = `${localDate()} ${new Date().toTimeString().slice(0, 8)}`;
  syncInvoicePaymentStatus(payment.invoice_id);
  return withPaymentRelations(payment);
}
