import { useEffect, useState } from "react";
import Button from "../../Components/Ui/Button";
import ReceiptPrintContent from "./components/receipt-print-content";
import usePaymentPrint from "./hooks/use-payment-print";

const PAPER_SIZES = {
  A4: { width: 210, height: 297, padding: "12mm" },
  A5: { width: 148, height: 210, padding: "8mm" },
};

export default function Print({ id }) {
  const [paperSize, setPaperSize] = useState("A4");
  const { payment, loading } = usePaymentPrint(id);

  useEffect(() => {
    if (!payment) return;
    const size = PAPER_SIZES[paperSize];
    const style = document.createElement("style");
    style.setAttribute("data-payment-print-style", "true");
    style.innerHTML = `@page { size: ${size.width}mm ${size.height}mm; margin: 0; } @media print { html, body, #app { width:100%!important; height:auto!important; min-height:0!important; margin:0!important; padding:0!important; overflow:visible!important; background:#fff!important; } body * { visibility:hidden!important; } .receipt-print-area, .receipt-print-area * { visibility:visible!important; } .receipt-print-area { position:relative!important; display:block!important; width:${size.width}mm!important; min-height:0!important; height:auto!important; margin:0 auto!important; padding:${size.padding}!important; border:0!important; box-shadow:none!important; overflow:visible!important; box-sizing:border-box!important; break-inside:avoid; } .receipt-print-area * { box-sizing:border-box!important; } .no-print { display:none!important; } }`;
    document.head.appendChild(style);
    return () => style.remove();
  }, [payment, paperSize]);

  if (loading) return <div className="p-6">Loading receipt…</div>;
  if (!payment) return <div className="p-6">No payment was found.</div>;
  const size = PAPER_SIZES[paperSize];
  return <div className="min-h-screen bg-gray-100">
    <div className="no-print sticky top-0 z-50 flex items-center justify-between border-b bg-white px-6 py-3 shadow-sm">
      <div><h2 className="font-semibold">Receipt Preview</h2><p className="text-xs text-gray-500">{payment.payment_number}</p></div>
      <div className="flex items-center gap-3">
        <select aria-label="Paper size" value={paperSize} onChange={(event) => setPaperSize(event.target.value)} className="h-9 rounded-md border bg-white px-3 text-sm">{Object.keys(PAPER_SIZES).map((sizeName) => <option key={sizeName} value={sizeName}>{sizeName}</option>)}</select>
        <Button variant="secondary" onClick={() => window.history.back()}>Back</Button>
        <Button onClick={() => window.print()}>Print Receipt</Button>
      </div>
    </div>
    <div className="min-h-screen overflow-auto p-6"><ReceiptPrintContent payment={payment} width={size.width} paperSize={paperSize} /></div>
  </div>;
}
