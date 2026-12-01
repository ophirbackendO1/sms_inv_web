import { useEffect, useState } from "react";
import Button from "../../Components/Ui/Button";
import ContractPrintContent from "./components/contract-print-content";
import useContractPrint from "./hooks/use-contract-print";

const PAGE_SIZES = {
  A4: { label: "A4", widthMm: 210, heightMm: 297, printPadding: "12mm" },
  A5: { label: "A5", widthMm: 148, heightMm: 210, printPadding: "8mm" },
};

export default function Print({ id }) {
  const [paperSize, setPaperSize] = useState("A4");
  const { contract, loading } = useContractPrint(id);

  useEffect(() => {
    if (!contract) return;
    const size = PAGE_SIZES[paperSize];
    const styleEl = document.createElement("style");
    styleEl.setAttribute("data-contract-print-style", "true");
    styleEl.innerHTML = `
      @page { size: ${size.widthMm}mm ${size.heightMm}mm; margin: 0; }
      @media print {
        html, body, #app { width: 100% !important; height: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; background: white !important; }
        body * { visibility: hidden !important; }
        .contract-print-area, .contract-print-area * { visibility: visible !important; }
        .contract-print-area { position: relative !important; display: block !important; width: ${size.widthMm}mm !important; min-height: 0 !important; height: auto !important; max-height: none !important; margin: 0 auto !important; padding: ${size.printPadding} !important; border: none !important; border-radius: 0 !important; box-shadow: none !important; overflow: visible !important; background: white !important; box-sizing: border-box !important; }
        .contract-print-area * { box-sizing: border-box !important; }
        .contract-signatures, .contract-signature-block { break-inside: avoid !important; page-break-inside: avoid !important; }
        .contract-print-area { break-inside: avoid; }
        .no-print { display: none !important; }
      }
    `;
    document.head.appendChild(styleEl);
    return () => styleEl.remove();
  }, [contract, paperSize]);

  if (loading) return <div className="p-6">Loading contract...</div>;
  if (!contract) return <div className="p-6">No contract was found.</div>;

  const size = PAGE_SIZES[paperSize];
  return (
    <div className="min-h-screen bg-gray-100">
      <div className="no-print sticky top-0 z-50 flex items-center justify-between border-b bg-white px-6 py-3 shadow-sm">
        <div>
          <h2 className="font-semibold text-gray-900">Contract Preview</h2>
          <p className="text-xs text-gray-500">Contract #{contract.id}</p>
        </div>
        <div className="flex items-center gap-3">
          <select aria-label="Paper size" value={paperSize} onChange={(event) => setPaperSize(event.target.value)} className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm outline-none">
            {Object.entries(PAGE_SIZES).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
          </select>
          <Button variant="secondary" onClick={() => window.history.back()}>Back</Button>
          <Button onClick={() => window.print()}>Print</Button>
        </div>
      </div>
      <div className="min-h-screen overflow-auto p-6">
        <div className="flex items-start justify-center">
          <ContractPrintContent contract={contract} width={size.widthMm} height={size.heightMm} paperSize={paperSize} />
        </div>
      </div>
    </div>
  );
}
