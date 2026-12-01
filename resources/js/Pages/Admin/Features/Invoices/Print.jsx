import Button from "../../Components/Ui/Button";
import { useEffect, useState } from "react";
import InvoiceContent from "./components/invoice-content";
import useInvoicePrint from "./hooks/use-invoice-print";

const PAGE_SIZES = {
  A4: {
    label: "A4",
    widthMm: 210,
    heightMm: 297,
    printPadding: "12mm",
  },
  A5: {
    label: "A5",
    widthMm: 148,
    heightMm: 210,
    printPadding: "8mm",
  },
};

export default function Print({ id }) {
  const [paperSize, setPaperSize] = useState("A4");
  const { invoice, loading } = useInvoicePrint(id);

  useEffect(() => {
    if (!invoice) return;
    const size = PAGE_SIZES[paperSize];

    const styleEl = document.createElement("style");
    styleEl.setAttribute("data-invoice-print-style", "true");

    styleEl.innerHTML = `
  @page {
    size: ${size.widthMm}mm ${size.heightMm}mm;
    margin: 0;
  }

  @media print {
    html,
    body,
    #app {
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
      background: white !important;
    }

    body * {
      visibility: hidden !important;
    }

    .invoice-print-area,
    .invoice-print-area * {
      visibility: visible !important;
    }

    .invoice-print-area {
      position: relative !important;
      display: block !important;

      width: ${size.widthMm}mm !important;
      min-height: 0 !important;
      height: auto !important;
      max-height: none !important;

      margin: 0 auto !important;
      padding: ${size.printPadding} !important;

      border: none !important;
      border-radius: 0 !important;
      box-shadow: none !important;

      overflow: visible !important;
      background: white !important;
      box-sizing: border-box !important;
    }

    .invoice-print-area * {
      box-sizing: border-box !important;
    }

    .invoice-print-area table {
      width: 100% !important;
      table-layout: fixed !important;
      border-collapse: collapse !important;
    }

    .invoice-print-area tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .no-print {
      display: none !important;
    }
  }
`;

    document.head.appendChild(styleEl);

    return () => styleEl.remove();
  }, [invoice, paperSize]);

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!invoice) {
    return <div>No Invoice</div>;
  }

  const size = PAGE_SIZES[paperSize];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* TOOLBAR */}
      <div className="no-print sticky top-0 z-50 flex items-center justify-between border-b bg-white px-6 py-3 shadow-sm">
        <div>
          <h2 className="font-semibold text-gray-900">
            Invoice Preview
          </h2>

          <p className="text-xs text-gray-500">
            {invoice.invoice_number} · {invoice.school?.name ?? "School"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={paperSize}
            onChange={(e) => setPaperSize(e.target.value)}
            className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm outline-none"
          >
            {Object.entries(PAGE_SIZES).map(([key, value]) => (
              <option key={key} value={key}>
                {value.label}
              </option>
            ))}
          </select>

          <Button
            variant="secondary"
            onClick={() => window.history.back()}
          >
            Back
          </Button>

          <Button onClick={() => window.print()}>
            Print
          </Button>
        </div>
      </div>

      {/* PREVIEW AREA */}
      <div className="min-h-screen overflow-auto p-6">
        <div className="flex justify-center items-start">
          <InvoiceContent
            invoice={invoice}
            width={size.widthMm}
            height={size.heightMm}
          />
        </div>
      </div>
    </div>
  );
}
