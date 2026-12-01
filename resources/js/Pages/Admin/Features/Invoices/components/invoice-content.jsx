export default function InvoiceContent({
  invoice,
  innerRef,
  width = 210,
  height = 297,
}) {
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-US").format(amount ?? 0);

  return (
    <div
      ref={innerRef}
      className="invoice-print-area mx-auto bg-white border border-gray-200 rounded-lg text-gray-800"
      style={{
        width: `${width}mm`,
        minHeight: `${height}mm`,
        height: "auto",
        padding: "12mm",
        boxSizing: "border-box",
      }}
    >
      {/* HEADER */}
      <div className="flex items-start justify-between border-b-2 border-gray-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-wide text-gray-900">
            OPHIR
          </h1>
          <p className="text-xs font-semibold tracking-widest text-gray-500">
            BUSINESS MANAGEMENT
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Business Management Solutions
          </p>
        </div>

        <div className="text-right">
          <h2 className="text-3xl font-bold uppercase tracking-wider">
            Invoice
          </h2>
          <p className="mt-2 text-sm font-semibold">
            {invoice.invoice_number}
          </p>
          <p className="text-xs text-gray-500">
            Date: {invoice.issued_at ?? "-"}
          </p>
        </div>
      </div>

      {/* SCHOOL INFORMATION */}
      <div className="grid grid-cols-2 gap-6 py-6">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">
            Billed To
          </p>
          <h3 className="text-base font-bold">
            {invoice.school?.name ?? "—"}
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            {invoice.school?.address ?? "—"}
            {invoice.school?.contact_person ? ` · ${invoice.school.contact_person}` : ""}
            {invoice.school?.phone_number ? ` · ${invoice.school.phone_number}` : ""}
          </p>
        </div>

        <div className="text-right">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">
            Invoice Details
          </p>
          <p className="text-xs">
            <span className="text-gray-500">Invoice No:</span>{" "}
            <span className="font-semibold">{invoice.invoice_number}</span>
          </p>
          <p className="mt-1 text-xs">
            <span className="text-gray-500">Due Date:</span>{" "}
            <span className="font-semibold">{invoice.due_at ?? "-"}</span>
          </p>
          <p className="mt-1 text-xs">
            <span className="text-gray-500">Status:</span>{" "}
            <span className="font-semibold uppercase">{invoice.status}</span>
          </p>
        </div>
      </div>

      {/* ITEMS TABLE */}
      <table className="w-full border-collapse text-left text-xs">
        <colgroup>
          <col style={{ width: "7%" }} />
          <col style={{ width: "35%" }} />
          <col style={{ width: "8%" }} />
          <col style={{ width: "17%" }} />
          <col style={{ width: "15%" }} />
          <col style={{ width: "18%" }} />
        </colgroup>
        <thead>
          <tr className="border-y-2 border-gray-800 bg-gray-100">
            <th className="px-2 py-3 text-center">No.</th>
            <th className="px-2 py-3">Description</th>
            <th className="px-2 py-3 text-center">Qty</th>
            <th className="px-2 py-3 text-right">Unit Price</th>
            <th className="px-2 py-3 text-right">Discount</th>
            <th className="px-2 py-3 text-right">Amount</th>
          </tr>
        </thead>

        <tbody>
          {invoice.items?.length > 0 ? (
            invoice.items.map((item, index) => (
              <tr key={item.id} className="border-b border-gray-200">
                <td className="px-2 py-3 text-center">{index + 1}</td>
                <td className="px-2 py-3">
                  <p className="font-semibold">
                    {item.description}
                  </p>
                  <p className="mt-1 text-[10px] text-gray-500">
                    {invoice.billing_month ? `Billing month: ${invoice.billing_month}` : ""}
                  </p>
                </td>
                <td className="px-2 py-3 text-center">
                  {item.quantity}
                </td>
                <td className="px-2 py-3 text-right whitespace-nowrap">
                  {formatCurrency(item.unit_price)}
                </td>
                <td className="px-2 py-3 text-right whitespace-nowrap">
                  {formatCurrency(item.discount_amount)}
                </td>
                <td className="px-2 py-3 text-right font-semibold whitespace-nowrap">
                  {formatCurrency(item.total_price ?? (Number(item.quantity ?? 1) * Number(item.unit_price ?? 0) - Number(item.discount_amount ?? 0)))}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="py-8 text-center text-gray-500">
                No invoice items found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* TOTAL SUMMARY */}
      <div className="mt-6 flex justify-end">
        <div className="w-64 space-y-3 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-medium">
              {formatCurrency(invoice.subtotal)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Discount</span>
            <span className="font-medium">
              -{formatCurrency(invoice.discount_amount)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Tax</span>
            <span className="font-medium">
              {formatCurrency(invoice.tax_amount)}
            </span>
          </div>

          <div className="flex justify-between border-t-2 border-gray-800 pt-3 text-sm">
            <span className="font-bold">Grand Total</span>
            <span className="font-bold">
              {formatCurrency(invoice.total_amount)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-gray-300 pt-4 text-xs">
        <div className="flex justify-between py-1">
          <span>Total completed payments</span>
          <span className="font-semibold">{formatCurrency(invoice.paymentSummary?.total_paid ?? 0)} MMK</span>
        </div>
        <div className="flex justify-between py-1">
          <span>Outstanding balance</span>
          <span className="font-semibold">{formatCurrency(invoice.paymentSummary?.outstanding_balance ?? invoice.total_amount)} MMK</span>
        </div>
        <div className="flex justify-between border-t border-gray-300 pt-2 font-bold uppercase">
          <span>Payment status</span>
          <span>{invoice.status === "partially_paid" ? "Partially paid" : invoice.status}</span>
        </div>
      </div>

      {/* FOOTER */}
      <div className="mt-12 border-t border-gray-200 pt-4 text-center">
        <p className="text-xs font-semibold text-gray-700">
          Thank you for your business!
        </p>
        <p className="mt-1 text-[10px] text-gray-400">
          This is a computer-generated invoice.
        </p>
        <p className="mt-2 text-xs font-bold tracking-wider text-gray-700">
          OPHIR BUSINESS MANAGEMENT
        </p>
      </div>
    </div>
  );
}
