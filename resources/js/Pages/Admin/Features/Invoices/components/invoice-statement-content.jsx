const formatCurrency = (amount) => new Intl.NumberFormat("en-US").format(Number(amount) || 0);
const formatDate = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const titleCase = (value) => String(value ?? "").replaceAll("_", " ");

export default function InvoiceStatementContent({ invoice, payments }) {
  const summary = invoice.paymentSummary ?? {};
  const isPaid = Number(summary.outstanding_balance ?? 0) === 0 && Number(invoice.total_amount) > 0;
  const generatedDate = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <article className="statement-print-area mx-auto min-h-[297mm] w-[210mm] rounded-lg border border-gray-200 bg-white p-[12mm] text-gray-800 shadow-sm">
      <header className="flex items-start justify-between border-b-2 border-gray-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-wide text-gray-900">OPHIR</h1>
          <p className="text-xs font-semibold tracking-widest text-gray-500">BUSINESS MANAGEMENT</p>
          <p className="mt-2 text-xs text-gray-500">Business Management Solutions</p>
        </div>
        <div className="text-right">
          <h2 className="text-3xl font-bold uppercase tracking-wider">Invoice Statement</h2>
          <p className="mt-2 text-sm font-semibold">Reference: {invoice.invoice_number}</p>
          <p className="text-xs text-gray-500">Generated: {generatedDate}</p>
          <p className={`mt-2 inline-block rounded px-2 py-1 text-xs font-bold uppercase ${isPaid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
            {isPaid ? "Paid" : titleCase(invoice.status)}
          </p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-6 border-b border-gray-200 py-6 text-xs">
        <div>
          <h3 className="mb-2 font-bold uppercase tracking-wider text-gray-500">School Information</h3>
          <p className="font-semibold text-gray-900">{invoice.school?.name ?? "—"}</p>
          <p className="mt-1 text-gray-600">{invoice.school?.address ?? "—"}</p>
          <p className="mt-1 text-gray-600">Contact: {invoice.school?.contact_person ?? "—"}</p>
          <p className="mt-1 text-gray-600">Phone: {invoice.school?.phone_number ?? "—"}</p>
          {invoice.school?.email && <p className="mt-1 text-gray-600">Email: {invoice.school.email}</p>}
        </div>
        <div className="text-right">
          <h3 className="mb-2 font-bold uppercase tracking-wider text-gray-500">Invoice Reference</h3>
          <p>Invoice Number: <span className="font-semibold">{invoice.invoice_number}</span></p>
          <p className="mt-1">Invoice Date: <span className="font-semibold">{formatDate(invoice.issued_at)}</span></p>
          <p className="mt-1">Due Date: <span className="font-semibold">{formatDate(invoice.due_at)}</span></p>
        </div>
      </section>

      <section className="py-6">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">Financial Summary</h3>
        <table className="w-full border-collapse text-sm">
          <tbody>
            <tr className="border-y border-gray-200"><td className="px-3 py-3">Original Invoice Total</td><td className="px-3 py-3 text-right font-semibold">{formatCurrency(summary.invoice_total ?? invoice.total_amount)} MMK</td></tr>
            <tr className="border-b border-gray-200"><td className="px-3 py-3">Total Paid <span className="text-xs text-gray-500">(completed payments)</span></td><td className="px-3 py-3 text-right font-semibold">{formatCurrency(summary.total_paid)} MMK</td></tr>
            <tr className="border-b-2 border-gray-800 bg-amber-50"><td className="px-3 py-4 text-base font-bold">Outstanding Balance</td><td className="px-3 py-4 text-right text-base font-bold text-amber-900">{formatCurrency(summary.outstanding_balance ?? invoice.total_amount)} MMK</td></tr>
          </tbody>
        </table>
      </section>

      <section className="mt-2">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">Payment History</h3>
        <table className="w-full table-fixed border-collapse text-[10px]">
          <thead><tr className="border-y-2 border-gray-800 bg-gray-100 text-left">
            <th className="px-2 py-3">Payment Number</th><th className="px-2 py-3">Payment Date</th><th className="px-2 py-3">Method</th><th className="px-2 py-3">Reference</th><th className="px-2 py-3 text-right">Amount</th><th className="px-2 py-3 text-right">Status</th>
          </tr></thead>
          <tbody>
            {payments.length ? payments.map((payment) => <tr key={payment.id} className="border-b border-gray-200">
              <td className="break-words px-2 py-3 font-semibold">{payment.payment_number}</td><td className="px-2 py-3">{formatDate(payment.payment_date)}</td><td className="break-words px-2 py-3">{titleCase(payment.payment_method)}</td><td className="break-words px-2 py-3">{payment.reference_number ?? "—"}</td><td className="whitespace-nowrap px-2 py-3 text-right">{formatCurrency(payment.amount)} MMK</td><td className="px-2 py-3 text-right font-semibold uppercase">{titleCase(payment.status)}</td>
            </tr>) : <tr><td colSpan={6} className="py-6 text-center text-gray-500">No payments recorded.</td></tr>}
          </tbody>
        </table>
      </section>

      <footer className="mt-8 border-t border-gray-200 pt-4 text-center text-[10px] text-gray-500">
        Statement for original invoice {invoice.invoice_number}. This document does not create a new invoice or payment.
      </footer>
    </article>
  );
}
