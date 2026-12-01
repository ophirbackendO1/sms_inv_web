import { BiPencil, BiTrash } from "react-icons/bi"
import { Table, TableActionButton, TableActionButtonGroup, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHeader } from "../../../Components/Ui/Table"
import { TableSkeleton } from "../../../Components/Ui/TableSkeleton"
import { LuEye } from "react-icons/lu"

export default function DataTable({
  data,
  loading,
  onView,
  onEdit,
  onDelete,
}) {
  return loading ? <TableSkeleton columns={6} /> : (

    <Table>
      <TableHeader>
        <TableRowHeader>
          <TableHead className="w-[80px] text-center">No</TableHead>
          <TableHead>School Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Address</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead className="text-center"> Actions </TableHead>
        </TableRowHeader>
      </TableHeader>

      <TableBody>
        {data?.length > 0 ? (
          data.map((row, index) => (
            <TableRow key={row.id}>
              <TableCell className="text-muted-foreground text-center">
                {index + 1}
              </TableCell>

              <TableCell className="font-medium">
                {row.name}
              </TableCell>

              <TableCell className="font-medium">
                {row.email}
              </TableCell>

              <TableCell className="font-medium text-muted-foreground">
                {row.address}
              </TableCell>

              <TableCell className="font-medium">
                {row.phone_number}
              </TableCell>

              <TableCell>
                <TableActionButtonGroup>
                  <TableActionButton
                    icon={LuEye}
                    onClick={() => onView(row.id)}
                    className="hover:bg-primary/10 hover:text-primary"
                  />

                  <TableActionButton
                    icon={BiPencil}
                    onClick={() => onEdit(row.id)}
                    className="hover:bg-primary/10 hover:text-primary"
                  />

                  <TableActionButton
                    icon={BiTrash}
                    onClick={() => onDelete(row)}
                    className="hover:bg-red-500/10 hover:text-red-500"
                  />
                </TableActionButtonGroup>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell
              colSpan={6}
              className="h-20 text-center font-semibold text-muted-foreground"
            >
              No data found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}