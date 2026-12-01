import { billingHistories } from "./billing_histories";
import { contracts } from "./contracts";

export const payments = [
  {
    id: 1, invoice_id: 1, payment_number: "PAY-000001", amount: 300000,
    payment_method: "cash", payment_type: "partial_payment", reference_number: null,
    payment_date: "2026-11-20", notes: "Initial cash payment.", status: "completed",
    created_at: "2026-11-20 10:30:00", updated_at: "2026-11-20 10:30:00",
  },
  {
    id: 2, invoice_id: 1, payment_number: "PAY-000002", amount: 300000,
    payment_method: "bank_transfer", payment_type: "partial_payment", reference_number: "KBZ-TRX-928374",
    payment_date: "2026-11-25", notes: "Second installment by bank transfer.", status: "completed",
    created_at: "2026-11-25 14:15:00", updated_at: "2026-11-25 14:15:00",
  },
  {
    id: 3, invoice_id: 2, payment_number: "PAY-000003", amount: 450000,
    payment_method: "mobile_wallet", payment_type: "partial_payment", reference_number: "WAVE-TRX-123456",
    payment_date: "2026-11-26", notes: "Wallet transfer awaiting confirmation.", status: "pending",
    created_at: "2026-11-26 09:00:00", updated_at: "2026-11-26 09:00:00",
  },
  {
    id: 4, invoice_id: 3, payment_number: "PAY-000004", amount: 200000,
    payment_method: "bank_transfer", payment_type: "partial_payment", reference_number: "AYA-TRX-567890",
    payment_date: "2026-11-27", notes: "Transfer was rejected by the bank.", status: "failed",
    created_at: "2026-11-27 11:20:00", updated_at: "2026-11-27 11:20:00",
  },
  {
    id: 5, invoice_id: 1, payment_number: "PAY-000005", amount: 500000,
    payment_method: "cheque", payment_type: "full_payment", reference_number: "CHQ-2026-4451",
    payment_date: "2026-11-29", notes: "Final installment; invoice settled.", status: "completed",
    created_at: "2026-11-29 12:00:00", updated_at: "2026-11-29 12:00:00",
  },
  {
    id: 6, invoice_id: 4, payment_number: "PAY-000006", amount: 100000,
    payment_method: "other", payment_type: "partial_payment", reference_number: null,
    payment_date: "2026-11-28", notes: "Payment was refunded.", status: "refunded",
    created_at: "2026-11-28 15:00:00", updated_at: "2026-11-30 09:00:00",
  },
  {
    id: 7, invoice_id: 4, payment_number: "PAY-000007", amount: 50000,
    payment_method: "cash", payment_type: "partial_payment", reference_number: null,
    payment_date: "2026-11-29", notes: "Payment was cancelled before processing.", status: "cancelled",
    created_at: "2026-11-29 10:00:00", updated_at: "2026-11-29 10:05:00",
  },
];

const paidContractPayments = billingHistories
  .filter((history) => history.invoice_id && history.status === "paid")
  .map((history, index) => {
    const contract = contracts.find((item) => Number(item.id) === Number(history.contract_id));
    const monthIndex = new Date(`${history.month} 1, ${contract.start_date.slice(0, 4)}`).getMonth();
    let year = Number(contract.start_date.slice(0, 4));
    if (monthIndex < Number(contract.start_date.slice(5, 7)) - 1) year += 1;
    const paymentId = 8 + index;
    const paymentDate = `${year}-${String(monthIndex + 1).padStart(2, "0")}-05`;
    const timestamp = `${paymentDate} 10:00:00`;
    return {
      id: paymentId,
      invoice_id: Number(history.invoice_id),
      payment_number: `PAY-${String(paymentId).padStart(6, "0")}`,
      amount: Number(history.amount),
      payment_method: "bank_transfer",
      payment_type: "full_payment",
      reference_number: `CONTRACT-${contract.id}-${history.month.toUpperCase()}`,
      payment_date: paymentDate,
      notes: "Seeded completed contract billing payment.",
      status: "completed",
      created_at: timestamp,
      updated_at: timestamp,
    };
  });

payments.push(...paidContractPayments);
