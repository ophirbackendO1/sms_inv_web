import { LuEye } from "react-icons/lu"
import { BiDollarCircle } from "react-icons/bi"
import { Table, TableActionButton, TableActionButtonGroup, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHeader } from "../../../Components/Ui/Table"
import { TableSkeleton } from "../../../Components/Ui/TableSkeleton"

export default function PackageTable({
  packages,
  loading,
  onView,
  onPricing,
}) {
  return loading ? <TableSkeleton columns={4} /> : (

    <Table>
      <TableHeader>
        <TableRowHeader>
          <TableHead className="w-[80px] text-center">No.</TableHead>
          <TableHead>Package Name</TableHead>
          <TableHead className="text-center"> Actions </TableHead>
        </TableRowHeader>
      </TableHeader>

      <TableBody>
        {packages.length > 0 ? (
          packages.map((pkg, index) => (
            <TableRow key={pkg.id}>
              <TableCell className="text-muted-foreground text-center">
                {index + 1}
              </TableCell>

              <TableCell className="font-medium">
                {pkg.name}
              </TableCell>

              <TableCell>
                <TableActionButtonGroup>
                  <TableActionButton
                    icon={LuEye}
                    onClick={() => onView(pkg.id)}
                    className="hover:bg-primary/10 hover:text-primary"
                  />
                  <TableActionButton
                    icon={BiDollarCircle}
                    onClick={() => onPricing(pkg)}
                    className="hover:bg-primary/10 hover:text-primary"
                  />
                </TableActionButtonGroup>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={4}
              className="h-20 text-center font-semibold text-muted-foreground"
            >
              No package found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
