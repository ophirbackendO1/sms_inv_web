import { billingHistories } from "./billing_histories";
import { contracts } from "./contracts";

export const invoiceItems = [
  { id: 1, invoice_id: 1, description: "School management service", quantity: 1, unit_price: 1200000, discount_amount: 0, amount: 1200000, total_price: 1200000 },
  { id: 2, invoice_id: 2, description: "School software access", quantity: 1, unit_price: 500000, discount_amount: 0, amount: 500000, total_price: 500000 },
  { id: 3, invoice_id: 3, description: "Annual school software access", quantity: 1, unit_price: 800000, discount_amount: 0, amount: 800000, total_price: 800000 },
  { id: 4, invoice_id: 4, description: "School management service", quantity: 1, unit_price: 600000, discount_amount: 0, amount: 600000, total_price: 600000 },
];

billingHistories.filter((history) => history.invoice_id).forEach((history) => {
  const contract = contracts.find((item) => Number(item.id) === Number(history.contract_id));
  const subtotal = Number(history.amount);
  const monthIndex = new Date(`${history.month} 1, ${contract.start_date.slice(0, 4)}`).getMonth();
  let year = Number(contract.start_date.slice(0, 4));
  if (monthIndex < Number(contract.start_date.slice(5, 7)) - 1) year += 1;
  const monthName = new Date(year, monthIndex, 1).toLocaleString("en-US", { month: "long" });
  const cycleMonths = Number(contract.billing_cycle_months ?? 1);
  const cycleLabel = cycleMonths === 1 ? "Monthly" : cycleMonths === 3 ? "Quarterly" : `${cycleMonths}-Month`;
  invoiceItems.push({
    id: invoiceItems.length + 1,
    invoice_id: Number(history.invoice_id),
    billing_history_id: Number(history.id),
    description: `${cycleLabel} Contract Billing - ${monthName} ${year}`,
    quantity: Number(contract.number_of_student) * cycleMonths,
    unit_price: Number(contract.price_per_student),
    discount_amount: 0,
    amount: subtotal,
    total_price: subtotal,
  });
});
