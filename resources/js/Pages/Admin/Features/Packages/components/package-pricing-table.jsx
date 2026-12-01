import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHeader } from "../../../Components/Ui/Table";
export default function PackagePricingTable({
  pricings,
}) {
  return (
    <>
      <Table>
        <TableHeader>
          <TableRowHeader>
            <TableHead>Minimum Students</TableHead>
            <TableHead>Maximum Students</TableHead>
            <TableHead>Price Per Student</TableHead>
          </TableRowHeader>
        </TableHeader>
        <TableBody>
          {pricings.length > 0 ? pricings.map((pricing) => (
            <TableRow key={pricing.id}>
              <TableCell>{pricing.min_student}</TableCell>
              <TableCell>{pricing.max_student}</TableCell>
              <TableCell>{Number(pricing.price_per_student).toLocaleString("en-US")} MMK</TableCell>
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={3} className="h-20 text-center font-semibold text-muted-foreground">No pricing ranges for this package.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  )
}