import { formatCurrency, formatDate } from "../../../lib/utils";
import PaymentStatusBadge from "./payment-status-badge";

export default function ReceiptPrintContent({ payment, width = 210, paperSize = "A4" }) {
  const paid = payment.status === "completed";
  return <article className="receipt-print-area relative mx-auto overflow-hidden border border-gray-200 bg-white p-10 text-gray-900 shadow-sm" style={{ width: `${width}mm`, minHeight: paperSize === "A5" ? "180mm" : "240mm", boxSizing: "border-box" }}>
    {paid && <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"><span className="rotate-[-28deg] select-none text-[90px] font-black tracking-[0.2em] text-emerald-600/[0.09]">PAID</span></div>}
    <div className="relative z-10">
      <header className="flex items-start justify-between border-b-2 border-gray-800 pb-5">
        <div><h1 className="text-2xl font-bold tracking-wide">OPHIR</h1><p className="text-xs font-semibold tracking-widest text-gray-500">BUSINESS MANAGEMENT</p></div>
        <div className="text-right"><h2 className="text-3xl font-bold uppercase tracking-wider">Receipt</h2><p className="mt-2 text-sm font-semibold">{payment.payment_number}</p></div>
      </header>
      <section className="grid grid-cols-2 gap-6 py-6">
        <div><p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">Received From</p><h3 className="font-bold">{payment.school?.name ?? "—"}</h3><p className="mt-1 text-xs text-gray-600">{payment.school?.address ?? "—"}</p><p className="mt-1 text-xs text-gray-600">{payment.school?.phone_number ?? ""}</p></div>
        <div className="space-y-1 text-right text-xs"><p><span className="text-gray-500">Payment Date: </span><strong>{formatDate(payment.payment_date)}</strong></p><p><span className="text-gray-500">Invoice: </span><strong>{payment.invoice?.invoice_number ?? "—"}</strong></p><p><span className="text-gray-500">Method: </span><strong className="capitalize">{payment.payment_method.replaceAll("_", " ")}</strong></p><p><span className="text-gray-500">Type: </span><strong className="capitalize">{payment.payment_type.replaceAll("_", " ")}</strong></p><p><span className="text-gray-500">Reference: </span><strong>{payment.reference_number ?? "—"}</strong></p><div className="mt-2"><PaymentStatusBadge status={payment.status} /></div></div>
      </section>
      <table className="relative w-full border-collapse text-left text-sm">
        <thead><tr className="border-y-2 border-gray-800 bg-gray-100"><th className="px-3 py-3">Description</th><th className="px-3 py-3 text-right">Amount</th></tr></thead>
        <tbody>
          <tr className="border-b border-gray-200"><td className="px-3 py-4">Invoice Total</td><td className="px-3 py-4 text-right">{formatCurrency(payment.payment_summary.invoice_total)} MMK</td></tr>
          <tr className="border-b border-gray-200"><td className="px-3 py-4">Previously Paid Amount</td><td className="px-3 py-4 text-right">{formatCurrency(payment.paid_before_payment)} MMK</td></tr>
          <tr className="border-b border-gray-200 font-semibold"><td className="px-3 py-4">Current Payment Amount</td><td className="px-3 py-4 text-right">{formatCurrency(payment.current_payment_amount)} MMK</td></tr>
          <tr className="border-b-2 border-gray-800 font-bold"><td className="px-3 py-4">Remaining Balance</td><td className="px-3 py-4 text-right">{formatCurrency(payment.remaining_balance)} MMK</td></tr>
        </tbody>
      </table>
      {payment.notes && <div className="mt-6"><p className="text-xs font-bold uppercase tracking-wider text-gray-500">Notes</p><p className="mt-1 text-sm">{payment.notes}</p></div>}
      <footer className="mt-12 border-t border-gray-200 pt-4 text-center text-xs text-gray-500">Thank you for your payment.</footer>
    </div>
  </article>;
}
