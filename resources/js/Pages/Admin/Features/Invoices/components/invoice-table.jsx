import { BiPencil, BiPrinter, BiTrash } from "react-icons/bi"
import { Table, TableActionButton, TableActionButtonGroup, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHeader } from "../../../Components/Ui/Table"
import { TableSkeleton } from "../../../Components/Ui/TableSkeleton"
import { formatCurrency, formatDate } from "../../../lib/utils"
import { LuEye } from "react-icons/lu"
import Badge from "../../../Components/Ui/Badge"

export default function InvoiceTable({
  invoices,
  loading,
  onDelete,
  onView,
  onPrint,
}) {
  return loading ? <TableSkeleton columns={8} /> : (

    <Table>
      <TableHeader>
        <TableRowHeader>
          <TableHead>Invoice Number</TableHead>
          <TableHead>School Name</TableHead>
          <TableHead className="text-right">Total Amount</TableHead>
          <TableHead className="text-center">Issued At</TableHead>
          <TableHead className="text-center">Due At</TableHead>
          <TableHead className="text-center">Status</TableHead>
          <TableHead className="text-center">Actions</TableHead>
        </TableRowHeader>
      </TableHeader>

      <TableBody>
        {invoices.length > 0 ? (
          invoices.map((invoice, index) => (
            <TableRow key={invoice.id}>
              <TableCell className="font-medium">
                {invoice.invoice_number}
              </TableCell>

              <TableCell className="font-medium">
                {invoice.schoolName}
              </TableCell>

              <TableCell className="font-medium text-right">
                {formatCurrency(invoice.total_amount)}
              </TableCell>

              <TableCell className="font-medium text-center">
                {formatDate(invoice.issued_at)}
              </TableCell>

              <TableCell className="font-medium text-center">
                {formatDate(invoice.due_at)}
              </TableCell>

              <TableCell className="font-medium text-center capitalize">
                <Badge size="sm" variant={invoice.status === "paid" ? "success" : invoice.status === "partially_paid" ? "info" : invoice.status === "overdue" ? "danger" : invoice.status === "unpaid" || invoice.status === "pending" ? "warning" : "secondary"} rounded="full">{invoice.status.replaceAll("_", " ")}</Badge>
              </TableCell>

              <TableCell>
                <TableActionButtonGroup>
                  <TableActionButton
                    icon={LuEye}
                    onClick={() => onView(invoice.id)}
                    className="hover:bg-yellow-500/10 hover:text-yellow-500"
                  />

                  <TableActionButton
                    icon={BiTrash}
                    onClick={() => onDelete(invoice)}
                    disabled={invoice.paymentSummary?.payment_count > 0}
                    title={invoice.paymentSummary?.payment_count > 0 ? "Invoices with payments cannot be deleted" : "Delete invoice"}
                    className="hover:bg-red-500/10 hover:text-red-500"
                  />

                  <TableActionButton
                    icon={BiPrinter}
                    onClick={() => onPrint(invoice.id)}
                    className="hover:bg-green-500/10 hover:text-green-500"
                  />
                </TableActionButtonGroup>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={7}
              className="h-20 text-center font-semibold text-muted-foreground"
            >
              No invoice found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
