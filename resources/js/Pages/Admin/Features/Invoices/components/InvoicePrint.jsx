import { useRef } from "react";

export default function InvoicePrint({ invoice }) {
  const printRef = useRef(null);

  const handlePrint = (size) => {
    if (!printRef.current) return;

    printRef.current.dataset.paper = size.toLowerCase();

    window.print();
  };

  return (
    <>
      {/* Print Actions */}
      <div className="flex gap-2">
        <button onClick={() => handlePrint("A4")}>
          Print A4
        </button>

        <button onClick={() => handlePrint("A5")}>
          Print A5
        </button>
      </div>

      {/* Target Content */}
      <div ref={printRef} id="invoice-print-root">
        <div className="invoice-content">
          <h1>INVOICE</h1>

          <p>Invoice No: {invoice.invoice_no}</p>
          <p>Customer: {invoice.customer_name}</p>

          <table className="w-full border">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.quantity}</td>
                  <td>{item.price}</td>
                  <td>{item.quantity * item.price}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3>Total: {invoice.total}</h3>
        </div>
      </div>
    </>
  );
}
