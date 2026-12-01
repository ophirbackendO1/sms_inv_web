import { useEffect, useState } from "react";
import Button from "../../Components/Ui/Button";
import { getInvoicePayments } from "../Payments/api/payment-api";
import useInvoicePrint from "./hooks/use-invoice-print";
import InvoiceStatementContent from "./components/invoice-statement-content";

export default function Statement({ id }) {
  const { invoice, loading } = useInvoicePrint(id);
  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getInvoicePayments(id)
      .then((records) => { if (active) setPayments(records); })
      .finally(() => { if (active) setPaymentsLoading(false); });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (!invoice || paymentsLoading) return;
    const style = document.createElement("style");
    style.innerHTML = `
      @page { size: A4; margin: 0; }
      @media print {
        html, body, #app { width:100%!important; height:auto!important; min-height:0!important; margin:0!important; padding:0!important; overflow:visible!important; background:white!important; }
        body * { visibility:hidden!important; }
        .statement-print-area, .statement-print-area * { visibility:visible!important; }
        .statement-print-area { position:relative!important; display:block!important; width:210mm!important; min-height:0!important; height:auto!important; margin:0 auto!important; padding:12mm!important; border:0!important; border-radius:0!important; box-shadow:none!important; overflow:visible!important; background:white!important; box-sizing:border-box!important; }
        .statement-print-area * { box-sizing:border-box!important; }
        .statement-print-area tr { break-inside:avoid; page-break-inside:avoid; }
        .no-print { display:none!important; }
      }
    `;
    document.head.appendChild(style);
    return () => style.remove();
  }, [invoice, paymentsLoading]);

  if (loading || paymentsLoading) return <div className="p-6">Loading...</div>;
  if (!invoice) return <div>No Invoice</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="no-print sticky top-0 z-50 flex items-center justify-between border-b bg-white px-6 py-3 shadow-sm">
        <div>
          <h2 className="font-semibold text-gray-900">Invoice Statement</h2>
          <p className="text-xs text-gray-500">Reference: {invoice.invoice_number} · {invoice.school?.name ?? "School"}</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => window.history.back()}>Back</Button>
          <Button onClick={() => window.print()}>Print Statement</Button>
        </div>
      </div>
      <div className="min-h-screen overflow-auto p-6">
        <div className="flex justify-center items-start">
          <InvoiceStatementContent invoice={invoice} payments={payments} />
        </div>
      </div>
    </div>
  );
}
