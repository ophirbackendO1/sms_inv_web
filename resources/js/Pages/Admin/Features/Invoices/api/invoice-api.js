import { invoices } from "../../../Database/invoices";
import { invoiceItems } from "../../../Database/invoiceItems";
import { billingHistories } from "../../../Database/billing_histories";
import { contracts } from "../../../Database/contracts";
import { schools } from "../../../Database/schools";
import { payments } from "../../../Database/payments";
import { getInvoicePaymentSummary, syncInvoicePaymentStatus } from "../../Payments/api/payment-api";

const delay = () => new Promise((resolve) => setTimeout(resolve, 150));
const nextInvoiceId = () => invoices.reduce((max, invoice) => Math.max(max, Number(invoice.id) || 0), 0) + 1;
const schoolFor = (invoice) => schools.find((school) => Number(school.id) === Number(invoice.school_id));
const linkedHistoryIds = (invoice) => invoice.billing_history_ids?.map(Number)
  ?? (invoice.billing_history_id ? [Number(invoice.billing_history_id)] : []);

export function getBillingPeriod(history, contract) {
  const monthIndex = new Date(`${history.month} 1, ${contract.start_date.slice(0, 4)}`).getMonth();
  let year = Number(contract.start_date.slice(0, 4));
  if (monthIndex < Number(contract.start_date.slice(5, 7)) - 1) year += 1;
  const monthName = new Date(year, monthIndex, 1).toLocaleString("en-US", { month: "long" });
  return { year, monthIndex, monthName };
}

export function buildContractInvoiceItem(history, contract) {
  const { year, monthName } = getBillingPeriod(history, contract);
  const cycleMonths = Number(contract.billing_cycle_months ?? 1);
  const quantity = Number(contract.number_of_student) * cycleMonths;
  const unitPrice = Number(contract.price_per_student);
  const amount = quantity * unitPrice;
  const cycleLabel = cycleMonths === 1 ? "Monthly" : cycleMonths === 3 ? "Quarterly" : `${cycleMonths}-Month`;
  return {
    billing_history_id: Number(history.id),
    description: `${cycleLabel} Contract Billing - ${monthName} ${year}`,
    quantity,
    unit_price: unitPrice,
    amount,
    total_price: amount,
    discount_amount: 0,
  };
}

export async function getInvoices(searchKeyword = "", status = "all") {
  await delay();
  invoices.forEach((invoice) => syncInvoicePaymentStatus(invoice.id));
  const keyword = searchKeyword.toLowerCase();
  return invoices.map((invoice) => ({ ...invoice, schoolName: schoolFor(invoice)?.name ?? "", paymentSummary: getInvoicePaymentSummary(invoice.id) }))
    .filter((invoice) => invoice.schoolName.toLowerCase().includes(keyword) || invoice.invoice_number.toLowerCase().includes(keyword))
    .filter((invoice) => status === "all" || invoice.status.toLowerCase() === status.toLowerCase());
}

export async function findInvoiceById(id) {
  await delay();
  syncInvoicePaymentStatus(id);
  const invoice = invoices.find((item) => Number(item.id) === Number(id));
  if (!invoice) return null;
  return {
    ...invoice,
    school: schoolFor(invoice) ?? null,
    items: invoiceItems.filter((item) => Number(item.invoice_id) === Number(invoice.id)),
    paymentSummary: getInvoicePaymentSummary(invoice.id),
  };
}

function persistItems(invoiceId, items) {
  for (let index = invoiceItems.length - 1; index >= 0; index -= 1) {
    if (Number(invoiceItems[index].invoice_id) === Number(invoiceId)) invoiceItems.splice(index, 1);
  }
  const nextItemId = () => invoiceItems.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
  items.forEach((item) => invoiceItems.push({ ...item, id: nextItemId(), invoice_id: Number(invoiceId) }));
}

export async function createInvoice(data) {
  await delay();
  const requestedIds = [...new Set((data.billing_history_ids ?? (data.billing_history_id ? [data.billing_history_id] : [])).map(Number))];
  if (!requestedIds.length) throw new Error("Select at least one billing period.");
  const selectedHistories = requestedIds.map((id) => billingHistories.find((history) => Number(history.id) === id));
  if (selectedHistories.some((history) => !history || history.invoice_id || history.status !== "invoice_not_generated")) {
    throw new Error("One or more selected billing periods already have an invoice.");
  }
  const contractId = Number(selectedHistories[0].contract_id);
  if (selectedHistories.some((history) => Number(history.contract_id) !== contractId)) {
    throw new Error("All billing periods must belong to one contract.");
  }
  const contract = contracts.find((item) => Number(item.id) === contractId);
  if (!contract || Number(contract.school_id) !== Number(data.school_id)) throw new Error("The selected contract does not belong to this school.");
  const items = selectedHistories.map((history) => buildContractInvoiceItem(history, contract));
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const discountAmount = Math.min(Math.max(Number(data.discount_amount) || 0, 0), subtotal);
  const totalAmount = subtotal - discountAmount;
  const id = nextInvoiceId();
  const billingMonths = selectedHistories.map((history) => history.month);
  const invoice = {
    ...data,
    id,
    contract_id: contractId,
    billing_history_ids: requestedIds,
    billing_history_id: requestedIds.length === 1 ? requestedIds[0] : null,
    billing_months: billingMonths,
    billing_month: requestedIds.length === 1 ? billingMonths[0] : null,
    subtotal,
    total_amount: totalAmount,
    invoice_number: `INV-${String(data.issued_at).slice(0, 4)}-${String(id).padStart(4, "0")}`,
  };
  delete invoice.items;
  invoices.push(invoice);
  persistItems(id, items);
  selectedHistories.forEach((history, index) => {
    history.invoice_id = id;
    history.status = "unpaid";
    history.amount = items[index].amount;
  });
  syncInvoicePaymentStatus(id);
  return id;
}

export async function updateInvoice(id, data) {
  await delay();
  const invoice = invoices.find((item) => Number(item.id) === Number(id));
  if (!invoice) throw new Error("No invoice found.");
  syncInvoicePaymentStatus(id);
  if (invoice.status === "paid") throw new Error("Paid invoices cannot be edited.");
  const billingHistoryIds = linkedHistoryIds(invoice);
  const schoolId = invoice.school_id;
  const status = invoice.status;
  const invoiceNumber = invoice.invoice_number;
  const subtotal = invoiceItems.filter((item) => Number(item.invoice_id) === Number(id))
    .reduce((sum, item) => sum + Number(item.amount ?? item.total_price ?? 0), 0);
  const discountAmount = Math.min(Math.max(Number(data.discount_amount) || 0, 0), subtotal);
  Object.assign(invoice, data, {
    id: Number(id),
    invoice_number: invoiceNumber,
    billing_history_id: invoice.billing_history_id,
    billing_history_ids: billingHistoryIds,
    contract_id: invoice.contract_id,
    billing_month: invoice.billing_month,
    billing_months: invoice.billing_months,
    school_id: schoolId,
    status,
    subtotal,
    discount_amount: discountAmount,
    total_amount: subtotal - discountAmount,
  });
  delete invoice.items;
  syncInvoicePaymentStatus(id);
  return invoice;
}

export async function deleteInvoice(id) {
  await delay();
  const index = invoices.findIndex((item) => Number(item.id) === Number(id));
  if (index === -1) throw new Error("No invoice found.");
  if (payments.some((payment) => Number(payment.invoice_id) === Number(id))) {
    throw new Error("Invoices with recorded payments cannot be deleted.");
  }
  const [removed] = invoices.splice(index, 1);
  for (let itemIndex = invoiceItems.length - 1; itemIndex >= 0; itemIndex -= 1) {
    if (Number(invoiceItems[itemIndex].invoice_id) === Number(id)) invoiceItems.splice(itemIndex, 1);
  }
  linkedHistoryIds(removed).forEach((historyId) => {
    const history = billingHistories.find((item) => Number(item.id) === historyId);
    if (history) { delete history.invoice_id; history.status = "invoice_not_generated"; }
  });
  return true;
}

export { nextInvoiceId };
