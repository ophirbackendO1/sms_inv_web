import { billingHistories } from "./billing_histories";
import { contracts } from "./contracts";

export const invoices = [
  { id: 1, school_id: 1, invoice_number: "INV-2026-0001", issued_at: "2026-01-01", due_at: "2026-01-08", subtotal: 1200000, discount_amount: 100000, tax_amount: 0, total_amount: 1100000, status: "paid" },
  { id: 2, school_id: 1, invoice_number: "INV-2026-0002", issued_at: "2026-04-01", due_at: "2026-04-08", subtotal: 500000, discount_amount: 0, tax_amount: 0, total_amount: 500000, status: "overdue" },
  { id: 3, school_id: 2, invoice_number: "INV-2026-0003", issued_at: "2026-02-15", due_at: "2026-02-22", subtotal: 800000, discount_amount: 50000, tax_amount: 0, total_amount: 750000, status: "overdue" },
  { id: 4, school_id: 3, invoice_number: "INV-2026-0004", issued_at: "2026-03-01", due_at: "2026-03-08", subtotal: 600000, discount_amount: 0, tax_amount: 0, total_amount: 600000, status: "overdue" },
];

function billingMonthDate(history, contract) {
  const month = new Date(`${history.month} 1, ${contract.start_date.slice(0, 4)}`).getMonth();
  let year = Number(contract.start_date.slice(0, 4));
  if (month < Number(contract.start_date.slice(5, 7)) - 1) year += 1;
  return `${year}-${String(month + 1).padStart(2, "0")}-01`;
}

const contractInvoices = billingHistories
  .filter((history) => history.invoice_id)
  .map((history) => {
    const contract = contracts.find((item) => Number(item.id) === Number(history.contract_id));
    const issuedAt = billingMonthDate(history, contract);
    const year = issuedAt.slice(0, 4);
    return {
      id: Number(history.invoice_id),
      school_id: Number(contract.school_id),
      billing_history_id: Number(history.id),
      billing_history_ids: [Number(history.id)],
      contract_id: Number(contract.id),
      billing_month: history.month,
      billing_months: [history.month],
      contract_start_date: contract.start_date,
      contract_end_date: contract.end_date,
      invoice_number: `INV-${year}-${String(history.invoice_id).padStart(4, "0")}`,
      issued_at: issuedAt,
      due_at: `${issuedAt.slice(0, 7)}-08`,
      subtotal: Number(history.amount),
      discount_amount: 0,
      tax_amount: 0,
      total_amount: Number(history.amount),
      status: history.status === "paid" ? "paid" : "overdue",
    };
  });

invoices.push(...contractInvoices);
