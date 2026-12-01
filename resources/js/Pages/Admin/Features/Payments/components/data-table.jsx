import { LuEye } from "react-icons/lu";
import { BiPrinter } from "react-icons/bi";
import { Table, TableActionButton, TableActionButtonGroup, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHeader } from "../../../Components/Ui/Table";
import { TableSkeleton } from "../../../Components/Ui/TableSkeleton";
import { formatCurrency, formatDate } from "../../../lib/utils";
import PaymentStatusBadge from "./payment-status-badge";

export default function DataTable({ payments, loading, onView, onPrint }) {
  if (loading) return <TableSkeleton columns={9} />;
  return (
    <Table>
      <TableHeader><TableRowHeader>
        <TableHead>Payment Number</TableHead><TableHead>Invoice</TableHead><TableHead>School</TableHead>
        <TableHead>Payment Date</TableHead><TableHead>Method</TableHead><TableHead>Type</TableHead>
        <TableHead className="text-right">Amount</TableHead><TableHead className="text-center">Status</TableHead><TableHead className="text-center">Actions</TableHead>
      </TableRowHeader></TableHeader>
      <TableBody>
        {payments.length ? payments.map((payment) => <TableRow key={payment.id}>
          <TableCell className="font-medium">{payment.payment_number}</TableCell>
          <TableCell>{payment.invoice?.invoice_number ?? "—"}</TableCell>
          <TableCell>{payment.schoolName}</TableCell>
          <TableCell>{formatDate(payment.payment_date)}</TableCell>
          <TableCell className="capitalize">{payment.payment_method.replaceAll("_", " ")}</TableCell>
          <TableCell className="capitalize">{payment.payment_type.replaceAll("_", " ")}</TableCell>
          <TableCell className="text-right">{formatCurrency(payment.amount)} MMK</TableCell>
          <TableCell className="text-center"><PaymentStatusBadge status={payment.status} /></TableCell>
          <TableCell><TableActionButtonGroup>
            <TableActionButton icon={LuEye} aria-label={`View payment ${payment.payment_number}`} onClick={() => onView(payment.id)} />
            <TableActionButton icon={BiPrinter} aria-label={`Print receipt ${payment.payment_number}`} onClick={() => onPrint(payment.id)} />
          </TableActionButtonGroup></TableCell>
        </TableRow>) : <TableRow><TableCell colSpan={9} className="h-20 text-center font-semibold text-muted-foreground">No payments found.</TableCell></TableRow>}
      </TableBody>
    </Table>
  );
}
